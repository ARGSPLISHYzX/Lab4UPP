import { Test, TestingModule } from '@nestjs/testing';
import { ProfileController } from '../controllers/ProfileController';
import { ProfileService } from '../controllers/ProfileController';
import { Profile } from '../entities/Profile';
import { UpdateProfileDto } from '../dto/batch.dto';

describe('ProfileController', () => {
  let controller: ProfileController;
  let profileService: ProfileService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfileController],
    }).compile();

    controller = module.get<ProfileController>(ProfileController);
    profileService = new ProfileService();
  });

  describe('getMyProfile', () => {
    it('should return the profile of user with id 1', async () => {
      const result = await controller.getMyProfile();
      expect(result).toBeInstanceOf(Profile);
      expect(result.userId).toBe(1);
    });
  });

  describe('updateProfile', () => {
    it('should update the profile with provided data', async () => {
      const updateProfileDto: UpdateProfileDto = {
        fullName: 'Jane Doe',
        email: 'jane.doe@example.com',
        phone: '+0987654321',
      };

      const result = await controller.updateProfile(updateProfileDto);
      expect(result).toBeInstanceOf(Profile);
      expect(result.fullName).toBe('Jane Doe');
      expect(result.email).toBe('jane.doe@example.com');
    });

    it('should handle partial updates correctly', async () => {
      const updateProfileDto: UpdateProfileDto = {
        fullName: 'John Updated',
      };

      const result = await controller.updateProfile(updateProfileDto);
      expect(result).toBeInstanceOf(Profile);
      expect(result.fullName).toBe('John Updated');
    });
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});