import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  HttpCode,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { z } from 'zod';
import { Roles } from '@/domain/enterprise/entities/user';
import { CreateUserUseCase } from '@/domain/application/use-cases/create-user';
import { UserAlreadyExistsError } from '@/domain/application/use-cases/errors/user-already-exists-error';
import { RequireRoles } from '@/infra/auth/roles.guard';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';
import { UserPresenter } from '../presenters/user-presenter';

const schema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.email(),
  password: z
    .string()
    .min(8)
    .max(100)
    .refine((value) => Buffer.byteLength(value, 'utf8') <= 72),
  roles: z.enum([Roles.ADMIN, Roles.EMPLOYEE]),
});

@Controller('/accounts')
@ApiTags('Users')
@ApiBearerAuth('access-token')
export class CreateUserByAdminController {
  constructor(private readonly createUser: CreateUserUseCase) {}

  @Post('admin')
  @RequireRoles(Roles.ADMIN)
  @HttpCode(201)
  async handle(
    @Body(new ZodValidationPipe(schema)) body: z.infer<typeof schema>,
  ) {
    const result = await this.createUser.execute({ ...body, active: true });
    if (result.isLeft()) {
      const error: Error = result.value;
      if (error instanceof UserAlreadyExistsError)
        throw new ConflictException(error.message);
      throw new BadRequestException(error.message);
    }
    return { user: UserPresenter.toHTTP(result.value.user) };
  }
}
