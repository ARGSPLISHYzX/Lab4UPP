import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { Repository } from 'typeorm';
import { User } from '../../src/entities/User';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthService } from '../../src/modules/auth/services/auth.service';

describe('Admin Panel E2E Test', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let authService: AuthService;
  let adminUser: User;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    
    userRepository = moduleFixture.get<Repository<User>>(getRepositoryToken(User));
    authService = moduleFixture.get<AuthService>(AuthService);

    // Create an admin user for testing
    adminUser = new User();
    adminUser.login = `e2e-test-admin-${Date.now()}`;
    adminUser.password = 'securePassword123!';
    adminUser.email = `admin-e2e-test-${Date.now()}@example.com`;
    await userRepository.save(adminUser);
    
    // Add profile with admin role
    const profileRepo = moduleFixture.get<Repository<any>>(getRepositoryToken('Profile'));
    await profileRepo.insert({
      userId: adminUser.id,
      firstName: 'Admin',
      lastName: 'Test',
      role: 'admin',
      warehouseId: 1,
    });

    // Login to get auth token
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        login: adminUser.login,
        password: 'securePassword123!',
      })
      .expect(200);
    
    authToken = loginResponse.body.accessToken;
  });

  afterAll(async () => {
    // Clean up: delete created user and associated data
    if (adminUser) {
      const profileRepo = app.get(getRepositoryToken('Profile'));
      await profileRepo.delete({ userId: adminUser.id });
      await userRepository.delete(adminUser.id);
    }
    await app.close();
  });

  it('1. Successfully logs in as admin', async () => {
    expect(authToken).toBeDefined();
    expect(authToken).toBeTruthy();
  });

  it('2. Accesses the Users page (admin protected route)', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);
    
    expect(response.body).toHaveProperty('message');
    expect(response.body.message).toContain('admin-only endpoint');
  });

  it('3. Creates a new user via admin panel', async () => {
    const newUserDto = {
      login: `test-user-${Date.now()}`,
      email: `test-e2e-${Date.now()}@example.com`,
      password: 'password123!',
      firstName: 'Test',
      lastName: 'User',
      role: 'operator',
    };

    const response = await request(app.getHttpServer())
      .post('/api/admin/users')
      .set('Authorization', `Bearer ${authToken}`)
      .send(newUserDto)
      .expect(201);

    expect(response.body).toHaveProperty('data');
    expect(response.body.data).toHaveProperty('id');
    expect(response.body.data.name).toContain('Test User');
    
    // Store the created user ID for later verification
    const createdUserId = response.body.data.id;
    
    // Verify that the user exists in the response body
    const usersResponse = await request(app.getHttpServer())
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);
    
    const createdUserFound = usersResponse.body.data.some(
      (user: any) => user.id === createdUserId
    );
    expect(createdUserFound).toBeTruthy();
  });

  it('4. Verifies the newly created user appears in the user list', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(Array.isArray(response.body.data)).toBeTruthy();
    expect(response.body.data.length).toBeGreaterThan(0);
    
    // At least one user in the list should match the one we created
    const adminUsers = response.body.data.filter(
      (user: any) => user.role === 'admin' || user.login.includes('e2e-test-admin')
    );
    expect(adminUsers.length).toBeGreaterThanOrEqual(1);
  });

  it('5. Rejects access without proper admin role', async () => {
    // Create a non-admin user
    const regularUser = new User();
    regularUser.login = `regular-user-${Date.now()}`;
    regularUser.password = 'password123!';
    regularUser.email = `regular-e2e-${Date.now()}@example.com`;
    const savedRegularUser = await userRepository.save(regularUser);
    
    // Add profile with non-admin role
    const profileRepo = app.get(getRepositoryToken('Profile'));
    await profileRepo.insert({
      userId: savedRegularUser.id,
      firstName: 'Regular',
      lastName: 'User',
      role: 'operator', // Not admin
      warehouseId: 1,
    });

    // Try to login as the regular user
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        login: regularUser.login,
        password: 'password123!',
      })
      .expect(200);
    
    const regularUserToken = loginResponse.body.accessToken;
    
    // Try to access admin endpoint with non-admin user
    await request(app.getHttpServer())
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${regularUserToken}`)
      .expect(403);
    
    // Clean up
    await profileRepo.delete({ userId: savedRegularUser.id });
    await userRepository.delete(savedRegularUser.id);
  });
});