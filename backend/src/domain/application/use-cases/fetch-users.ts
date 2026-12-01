import { Injectable } from '@nestjs/common';
import { UsersRepository } from '../repositories/users-repository';

@Injectable()
export class FetchUsersUseCase {
  constructor(private readonly users: UsersRepository) {}
  execute(page: number) {
    return this.users.findMany(page);
  }
}
