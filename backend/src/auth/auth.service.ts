import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { User } from '../users/user.entity';

@Injectable()
export class AuthService {
  constructor(private users: UsersService) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const u = await this.users.findByEmail(email);
    if (!u || !u.passwordHash) return null;
    const ok = await bcrypt.compare(password, u.passwordHash);
    return ok ? u : null;
  }

  signJwt(user: User) {
    return jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
  }
}
