import { InMemoryUsersRepository } from '../../../../test/repositories/in-memomry-users-repository';
import { makeUser } from '../../../../test/factories/make-user';
import { Roles } from '@/domain/enterprise/entities/user';
import { ChangeUserRoleUseCase } from './change-user-role';
import { OwnAccountChangeError } from './errors/own-account-change-error';
import { LastAdminError } from './errors/last-admin-error';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';

let users: InMemoryUsersRepository;
let sut: ChangeUserRoleUseCase;

describe('Change User Role', () => {
  beforeEach(() => {
    users = new InMemoryUsersRepository();
    sut = new ChangeUserRoleUseCase(users);
  });

  it('promotes an employee to admin', async () => {
    const admin = makeUser({ roles: Roles.ADMIN, active: true });
    const employee = makeUser({ roles: Roles.EMPLOYEE, active: true });
    users.items.push(admin, employee);
    const result = await sut.execute({
      actorId: admin.id.toString(),
      userId: employee.id.toString(),
      role: Roles.ADMIN,
    });
    expect(result.isRight()).toBe(true);
    expect(employee.roles).toBe(Roles.ADMIN);
  });

  it('refuses changing the own role', async () => {
    const admin = makeUser({ roles: Roles.ADMIN, active: true });
    users.items.push(admin, makeUser({ roles: Roles.ADMIN, active: true }));
    const result = await sut.execute({
      actorId: admin.id.toString(),
      userId: admin.id.toString(),
      role: Roles.EMPLOYEE,
    });
    expect(result.value).toBeInstanceOf(OwnAccountChangeError);
    expect(admin.roles).toBe(Roles.ADMIN);
  });

  it('refuses demoting the last active admin', async () => {
    const admin = makeUser({ roles: Roles.ADMIN, active: true });
    users.items.push(admin);
    const result = await sut.execute({
      actorId: 'other',
      userId: admin.id.toString(),
      role: Roles.EMPLOYEE,
    });
    expect(result.value).toBeInstanceOf(LastAdminError);
    expect(admin.roles).toBe(Roles.ADMIN);
  });

  it('returns not found for unknown users', async () => {
    expect(
      (
        await sut.execute({
          actorId: 'a',
          userId: 'missing',
          role: Roles.ADMIN,
        })
      ).value,
    ).toBeInstanceOf(ResourceNotFoundError);
  });
});
