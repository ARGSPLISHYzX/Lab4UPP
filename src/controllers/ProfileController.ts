import { Controller, Get, Patch, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { Profile } from '../entities/Profile';

// Mock service for demonstration
class ProfileService {
  async findByUserId(userId: number): Promise<Profile> {
    // In a real implementation, this would query the database
    const profile = new Profile();
    profile.id = 1;
    profile.userId = userId;
    profile.fullName = 'John Doe';
    profile.email = 'john.doe@example.com';
    profile.phone = '+1234567890';
    return profile;
  }

  async updateProfile(
    userId: number,
    fullName?: string,
    email?: string,
    phone?: string
  ): Promise<Profile> {
    // In a real implementation, this would update the database
    const profile = new Profile();
    profile.id = 1;
    profile.userId = userId;
    profile.fullName = fullName || 'John Doe';
    profile.email = email || 'john.doe@example.com';
    profile.phone = phone || '+1234567890';
    return profile;
  }
}

@Controller('api/profile')
export class ProfileController {
  private profileService = new ProfileService();

  @Get('/users/me')
  @HttpCode(HttpStatus.OK)
  async getMyProfile(): Promise<Profile> {
    // Hardcoded user_id = 1 as per requirement
    return this.profileService.findByUserId(1);
  }

  @Patch('/')
  @HttpCode(HttpStatus.OK)
  async updateProfile(
    @Body('fullName') fullName?: string,
    @Body('email') email?: string,
    @Body('phone') phone?: string,
  ): Promise<Profile> {
    // Hardcoded user_id = 1 as per requirement
    return this.profileService.updateProfile(1, fullName, email, phone);
  }
}