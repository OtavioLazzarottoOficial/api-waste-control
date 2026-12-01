import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { Roles } from '@/domain/enterprise/entities/user';
import { FetchUsersUseCase } from '@/domain/application/use-cases/fetch-users';
import { RequireRoles } from '@/infra/auth/roles.guard';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';
import { UserPresenter } from '../presenters/user-presenter';

@Controller('/accounts')
@ApiTags('Users')
@ApiBearerAuth('access-token')
export class FetchUsersController {
  constructor(private readonly fetchUsers: FetchUsersUseCase) {}

  @Get()
  @RequireRoles(Roles.ADMIN)
  async handle(
    @Query(
      'page',
      new ZodValidationPipe(
        z.coerce.number().int().min(1).max(10000).default(1),
      ),
    )
    page: number,
  ) {
    const users = await this.fetchUsers.execute(page);
    return { users: users.map(UserPresenter.toHTTP) };
  }
}
