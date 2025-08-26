import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  findByEmail(email: string) { return this.repo.findOne({ where: { email } }); }
  findById(id: number) { return this.repo.findOne({ where: { id } }); }

  async createLocal(email: string, passwordHash: string, name?: string) {
    const u = this.repo.create({ email, passwordHash, name });
    return this.repo.save(u);
  }

  async upsertGoogleUser(email: string, name?: string) {
    let u = await this.findByEmail(email);
    if (!u) u = this.repo.create({ email, name });
    if (name && !u.name) u.name = name;
    return this.repo.save(u);
  }

  async setGoogleRefreshToken(userId: number, refreshToken: string) {
    await this.repo.update({ id: userId }, { googleRefreshToken: refreshToken });
    return this.findById(userId);
  }
}
