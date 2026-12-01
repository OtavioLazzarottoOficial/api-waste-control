import { UsersRepository } from '@/domain/application/repositories/users-repository';
import { User } from '@/domain/enterprise/entities/user';
import { PrismaService } from '../prisma.service';
import { Injectable } from '@nestjs/common';
import { PrismaUserMapper } from '../mappers/prisma-user-mapper';

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(private prisma: PrismaService) {}

  async findPending(page: number): Promise<User[]> {
    const users = await this.prisma.user.findMany({ where: { active: false }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }], take: 20, skip: (page - 1) * 20 });
    return users.map(PrismaUserMapper.toDomain);
  }

  async findMany(page: number): Promise<User[]> {
    const users = await this.prisma.user.findMany({ orderBy: [{ name: 'asc' }, { id: 'asc' }], take: 20, skip: (page - 1) * 20 });
    return users.map(PrismaUserMapper.toDomain);
  }

  async countActiveAdmins(): Promise<number> {
    return this.prisma.user.count({ where: { roles: 'ADMIN', active: true } });
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    return user ? PrismaUserMapper.toDomain(user) : null;
  }

  async save(user: User): Promise<void> {
    await this.prisma.user.update({ where: { id: user.id.toString() }, data: PrismaUserMapper.toPrisma(user) });
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      return null;
    }

    return PrismaUserMapper.toDomain(user);
  }
  
  async create(user: User): Promise<void> {
    const data = PrismaUserMapper.toPrisma(user);

    await this.prisma.user.create({
      data,
    });
  }
}
