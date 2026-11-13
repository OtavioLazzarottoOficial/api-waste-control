import { makeUser } from '../../../../test/factories/make-user';
import { InMemoryUsersRepository } from '../../../../test/repositories/in-memomry-users-repository';
import { ActivateUserUseCase } from './activate-user';

it('activates an existing account and rejects an unknown account', async () => {
  const users = new InMemoryUsersRepository();
  const user = makeUser({ active: false });
  users.items.push(user);
  const sut = new ActivateUserUseCase(users);
  expect(await sut.execute(user.id.toString())).toBe(true);
  expect(user.active).toBe(true);
  expect(await sut.execute('missing')).toBe(false);
});
