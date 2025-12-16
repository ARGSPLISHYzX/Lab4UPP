import { Injectable } from '@nestjs/common';
import { Repository, DataSource } from 'typeorm';
import { User } from '../entities/User';
import { Profile } from '../entities/Profile';
import { Role } from '../entities/Role';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

export interface RegistrationResponse {
  message: string;
  firstLoginLink: string;
}

@Injectable()
export class AdminUserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    private dataSource: DataSource,
  ) {}

  async checkUserExists(login: string, email: string): Promise<boolean> {
    // Check if a user with the given login exists
    const userExists = await this.userRepository.findOne({
      where: { login: login },
    });

    if (userExists) {
      return true;
    }

    // Check if a profile with the given email exists
    const profileExists = await this.profileRepository.findOne({
      where: { email: email },
    });

    return profileExists ? true : false;
  }

  async createUser(
    login: string,
    password: string,
    fullName: string,
    email: string,
    phone: string,
    roleName: string = 'user', // Default role
  ): Promise<RegistrationResponse> {
    try {
      const savedUser = await this.dataSource.transaction(async (transactionalEntityManager) => {
        // Check if user already exists
        if (await this.checkUserExists(login, email)) {
          throw new Error('User with this login or email already exists');
        }

        // Hash the password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Get the role by name
        let role = await this.roleRepository.findOne({
          where: { name: roleName },
        });
        
        if (!role) {
          // If role doesn't exist, create a default user role
          role = new Role();
          role.name = roleName;
          role = await transactionalEntityManager.save(role);
        }

        // Create the user
        const user = new User();
        user.login = login;
        user.passwordHash = passwordHash;
        user.roleId = role.id;

        const savedUser = await transactionalEntityManager.save(user);

        // Create the profile
        const profile = new Profile();
        profile.userId = savedUser.id;
        profile.fullName = fullName;
        profile.email = email;
        profile.phone = phone;

        await transactionalEntityManager.save(profile);

        return savedUser;
      });

      // Generate a temporary JWT for first login (valid for 1 hour)
      const tempToken = jwt.sign(
        { userId: savedUser.id, login: savedUser.login },
        process.env.JWT_SECRET || 'default_secret',
        { expiresIn: '1h' }
      );

      return {
        message: 'User created',
        firstLoginLink: `/auth/first-login?token=${tempToken}`,
      };
    } catch (error) {
      throw error;
    }
  }
}