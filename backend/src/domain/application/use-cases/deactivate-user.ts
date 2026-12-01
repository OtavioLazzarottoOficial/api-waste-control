import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import { Roles } from '@/domain/enterprise/entities/user';
import { UsersRepository } from '../repositories/users-repository';
import { OwnAccountChangeError } from './errors/own-account-change-error';
import { LastAdminError } from './errors/last-admin-error';

interface DeactivateUserRequest {
  actorId: string;
  userId: string;
}

type DeactivateUserResponse = Either<
  ResourceNotFoundError | OwnAccountChangeError | LastAdminError,
  {}
>;

@Injectable()
export class DeactivateUserUseCase {
  constructor(private readonly users: UsersRepository) {}

  async execute({
    actorId,
    userId,
  }: DeactivateUserRequest): Promise<DeactivateUserResponse> {
    if (actorId === userId) return left(new OwnAccountChangeError());
    const user = await this.users.findById(userId);
    if (!user) return left(new ResourceNotFoundError());
    if (!user.active) return right({});
    if (
      user.roles === Roles.ADMIN &&
      (await this.users.countActiveAdmins()) <= 1
    ) {
      return left(new LastAdminError());
    }
    user.disable();
    await this.users.save(user);
    return right({});
  }
}
