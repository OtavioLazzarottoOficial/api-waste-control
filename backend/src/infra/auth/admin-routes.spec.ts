import 'reflect-metadata';
import { Reflector } from '@nestjs/core';
import { Roles } from '@/domain/enterprise/entities/user';
import { ROLES_KEY } from './roles.guard';
import { IS_PUBLIC_KEY } from './public';
import { FetchUsersController } from '../http/controllers/fetch-users.controller';
import { CreateUserByAdminController } from '../http/controllers/create-user-by-admin.controller';
import { DeactivateUserController } from '../http/controllers/deactivate-user.controller';
import { ChangeUserRoleController } from '../http/controllers/change-user-role.controller';

describe('User management routes', () => {
  const reflector = new Reflector();
  it.each([
    FetchUsersController,
    CreateUserByAdminController,
    DeactivateUserController,
    ChangeUserRoleController,
  ])('are authenticated and reserved for administrators: %s', (controller) => {
    const targets = [controller.prototype.handle, controller];
    expect(reflector.getAllAndOverride(IS_PUBLIC_KEY, targets)).not.toBe(true);
    expect(reflector.getAllAndOverride(ROLES_KEY, targets)).toEqual([
      Roles.ADMIN,
    ]);
  });
});
