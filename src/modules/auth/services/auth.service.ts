import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../../entities/User';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async validateUser(login: string, password: string): Promise<User | null> {
    // Find user by login
    const user = await this.userRepository.findOne({
      where: { login: login },
    });

    if (!user) {
      return null; // User not found
    }

    // Compare the provided password with the stored hash
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (isPasswordValid) {
      // Return the user object without the password hash for security
      const { passwordHash, ...result } = user;
      return result as User;
    }

    return null; // Invalid password
  }
}