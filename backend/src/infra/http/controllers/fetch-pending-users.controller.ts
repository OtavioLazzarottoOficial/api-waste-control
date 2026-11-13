import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { Roles } from '@/domain/enterprise/entities/user';
import { FetchPendingUsersUseCase } from '@/domain/application/use-cases/fetch-pending-users';
import { RequireRoles } from '@/infra/auth/roles.guard';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';

@Controller('/accounts')
@ApiTags('Authentication')
@ApiBearerAuth('access-token')
export class FetchPendingUsersController {
  constructor(private readonly fetchUsers: FetchPendingUsersUseCase) {}
  @Get('pending')
  @RequireRoles(Roles.ADMIN)
  async handle(@Query('page', new ZodValidationPipe(z.coerce.number().int().min(1).max(10000).default(1))) page: number) {
    const users = await this.fetchUsers.execute(page);
    return { users: users.map((user) => ({ id: user.id.toString(), name: user.name, email: user.email, createdAt: user.createdAt })) };
  }
}
