import { InMemoryUsersRepository } from '../../../../test/repositories/in-memomry-users-repository';
import { makeUser } from '../../../../test/factories/make-user';
import { Roles } from '@/domain/enterprise/entities/user';
import { DeactivateUserUseCase } from './deactivate-user';
import { OwnAccountChangeError } from './errors/own-account-change-error';
import { LastAdminError } from './errors/last-admin-error';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';

let users: InMemoryUsersRepository;
let sut: DeactivateUserUseCase;

describe('Deactivate User', () => {
  beforeEach(() => {
    users = new InMemoryUsersRepository();
    sut = new DeactivateUserUseCase(users);
  });

  it('deactivates an employee', async () => {
    const admin = makeUser({ roles: Roles.ADMIN, active: true });
    const employee = makeUser({ roles: Roles.EMPLOYEE, active: true });
    users.items.push(admin, employee);
    const result = await sut.execute({
      actorId: admin.id.toString(),
      userId: employee.id.toString(),
    });
    expect(result.isRight()).toBe(true);
    expect(employee.active).toBe(false);
  });

  it('refuses deactivating the own account', async () => {
    const admin = makeUser({ roles: Roles.ADMIN, active: true });
    users.items.push(admin);
    const result = await sut.execute({
      actorId: admin.id.toString(),
      userId: admin.id.toString(),
    });
    expect(result.value).toBeInstanceOf(OwnAccountChangeError);
    expect(admin.active).toBe(true);
  });

  it('refuses deactivating the last active admin', async () => {
    const admin = makeUser({ roles: Roles.ADMIN, active: true });
    users.items.push(admin);
    const result = await sut.execute({
      actorId: 'someone-else',
      userId: admin.id.toString(),
    });
    expect(result.value).toBeInstanceOf(LastAdminError);
    expect(admin.active).toBe(true);
  });

  it('deactivates an admin when another active admin remains', async () => {
    const actor = makeUser({ roles: Roles.ADMIN, active: true });
    const other = makeUser({ roles: Roles.ADMIN, active: true });
    users.items.push(actor, other);
    expect(
      (
        await sut.execute({
          actorId: actor.id.toString(),
          userId: other.id.toString(),
        })
      ).isRight(),
    ).toBe(true);
    expect(other.active).toBe(false);
  });

  it('returns not found for unknown users', async () => {
    expect(
      (await sut.execute({ actorId: 'a', userId: 'missing' })).value,
    ).toBeInstanceOf(ResourceNotFoundError);
  });
});
