import {
  Body,
  ConflictException,
  Controller,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { Roles } from '@/domain/enterprise/entities/user';
import { ChangeUserRoleUseCase } from '@/domain/application/use-cases/change-user-role';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { RequireRoles } from '@/infra/auth/roles.guard';
import { CurrentUser } from '@/infra/auth/current-user-decorator';
import type { UserPayload } from '@/infra/auth/jwt.strategy';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';

const schema = z.object({ roles: z.enum([Roles.ADMIN, Roles.EMPLOYEE]) });

@Controller('/accounts')
@ApiTags('Users')
@ApiBearerAuth('access-token')
export class ChangeUserRoleController {
  constructor(private readonly changeRole: ChangeUserRoleUseCase) {}

  @Patch(':id/role')
  @RequireRoles(Roles.ADMIN)
  @HttpCode(204)
  async handle(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(schema)) body: z.infer<typeof schema>,
    @CurrentUser() actor: UserPayload,
  ) {
    const result = await this.changeRole.execute({
      actorId: actor.sub,
      userId: id,
      role: body.roles,
    });
    if (result.isLeft()) {
      if (result.value instanceof ResourceNotFoundError)
        throw new NotFoundException(result.value.message);
      throw new ConflictException(result.value.message);
    }
  }
}
