import {
  ConflictException,
  Controller,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '@/domain/enterprise/entities/user';
import { DeactivateUserUseCase } from '@/domain/application/use-cases/deactivate-user';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { RequireRoles } from '@/infra/auth/roles.guard';
import { CurrentUser } from '@/infra/auth/current-user-decorator';
import type { UserPayload } from '@/infra/auth/jwt.strategy';

@Controller('/accounts')
@ApiTags('Users')
@ApiBearerAuth('access-token')
export class DeactivateUserController {
  constructor(private readonly deactivateUser: DeactivateUserUseCase) {}

  @Patch(':id/deactivate')
  @RequireRoles(Roles.ADMIN)
  @HttpCode(204)
  async handle(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() actor: UserPayload,
  ) {
    const result = await this.deactivateUser.execute({
      actorId: actor.sub,
      userId: id,
    });
    if (result.isLeft()) {
      if (result.value instanceof ResourceNotFoundError)
        throw new NotFoundException(result.value.message);
      throw new ConflictException(result.value.message);
    }
  }
}
