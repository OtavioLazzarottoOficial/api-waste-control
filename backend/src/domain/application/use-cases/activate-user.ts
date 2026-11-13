import { Injectable } from '@nestjs/common';
import { UsersRepository } from '../repositories/users-repository';

@Injectable()
export class ActivateUserUseCase {
  constructor(private readonly users: UsersRepository) {}

  async execute(id: string): Promise<boolean> {
    const user = await this.users.findById(id);
    if (!user) return false;
    user.activate();
    await this.users.save(user);
    return true;
  }
}
