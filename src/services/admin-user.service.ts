import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../entities/User';
import { Profile } from '../entities/Profile';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class AdminUserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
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
}