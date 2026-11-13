import { Injectable } from '@nestjs/common';
import { UsersRepository } from '../repositories/users-repository';

@Injectable()
export class FetchPendingUsersUseCase {
  constructor(private readonly users: UsersRepository) {}
  execute(page: number) { return this.users.findPending(page); }
}
