import { InMemoryUsersRepository } from '../../../../test/repositories/in-memomry-users-repository';
import { makeUser } from '../../../../test/factories/make-user';
import { FetchUsersUseCase } from './fetch-users';

it('lists active and inactive users ordered by name', async () => {
  const users = new InMemoryUsersRepository();
  users.items.push(
    makeUser({ name: 'Bruna', active: false }),
    makeUser({ name: 'Ana', active: true }),
  );
  const result = await new FetchUsersUseCase(users).execute(1);
  expect(result.map((user) => user.name)).toEqual(['Ana', 'Bruna']);
});
