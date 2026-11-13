import { Controller, HttpCode, NotFoundException, Param, ParseUUIDPipe, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ActivateUserUseCase } from '@/domain/application/use-cases/activate-user';
import { Roles } from '@/domain/enterprise/entities/user';
import { RequireRoles } from '@/infra/auth/roles.guard';

@Controller('/accounts')
@ApiTags('Authentication')
@ApiBearerAuth('access-token')
export class ActivateUserController {
  constructor(private readonly activateUser: ActivateUserUseCase) {}

  @Patch(':id/activate')
  @RequireRoles(Roles.ADMIN)
  @HttpCode(204)
  async handle(@Param('id', ParseUUIDPipe) id: string) {
    if (!(await this.activateUser.execute(id))) throw new NotFoundException();
  }
}
