import { InMemoryWeeklyMenusRepository } from '../../../../test/repositories/in-memory-weekly-menus-repository';
import { InMemoryMealsRepository } from '../../../../test/repositories/in-memory-meals-repository';
import { makeMeal } from '../../../../test/factories/make-meal';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import {
  AddMealToWeeklyMenuUseCase,
  CreateWeeklyMenuUseCase,
  DeleteWeeklyMenuUseCase,
  EditWeeklyMenuUseCase,
  FetchWeeklyMenusUseCase,
  GetWeeklyMenuUseCase,
  RemoveMealFromWeeklyMenuUseCase,
  parseIsoDate,
} from './weekly-menu-use-cases';
import { InvalidWeekStartError } from './errors/invalid-week-start-error';
import { WeeklyMenuAlreadyExistsError } from './errors/weekly-menu-already-exists-error';
import { MealDateOutsideDayError } from './errors/meal-date-outside-day-error';
import { MealAlreadyInMenuError } from './errors/meal-already-in-menu-error';

let meals: InMemoryMealsRepository;
let menus: InMemoryWeeklyMenusRepository;

async function createMenu(weekStart = '2026-12-07', title?: string) {
  const result = await new CreateWeeklyMenuUseCase(menus).execute({
    weekStart,
    title,
    userId: 'user-1',
  });
  if (result.isLeft()) throw result.value;
  return result.value.menu;
}

describe('Weekly menu use cases', () => {
  beforeEach(() => {
    meals = new InMemoryMealsRepository();
    menus = new InMemoryWeeklyMenusRepository(meals);
  });

  it('parses only real ISO dates', () => {
    expect(parseIsoDate('2026-12-07')?.toISOString()).toBe(
      '2026-12-07T00:00:00.000Z',
    );
    expect(parseIsoDate('2026-02-30')).toBeNull();
    expect(parseIsoDate('07/12/2026')).toBeNull();
  });

  it('creates an empty menu starting on a Monday', async () => {
    const menu = await createMenu('2026-12-07', '  Semana de Natal ');
    expect(menu.title).toBe('Semana de Natal');
    expect(menu.entries).toHaveLength(0);
    expect(menu.dateOf(6)).toBe('2026-12-13');
  });

  it('refuses a week start that is not a Monday and duplicated weeks', async () => {
    const sut = new CreateWeeklyMenuUseCase(menus);
    expect(
      (await sut.execute({ weekStart: '2026-12-09', userId: 'u' })).value,
    ).toBeInstanceOf(InvalidWeekStartError);
    await createMenu();
    expect(
      (await sut.execute({ weekStart: '2026-12-07', userId: 'u' })).value,
    ).toBeInstanceOf(WeeklyMenuAlreadyExistsError);
  });

  it('associates a meal to the matching weekday and lists it', async () => {
    const menu = await createMenu();
    const meal = makeMeal({ date: new Date('2026-12-08T00:00:00.000Z') });
    meals.items.push(meal);
    const result = await new AddMealToWeeklyMenuUseCase(menus, meals).execute({
      weeklyMenuId: menu.id.toString(),
      mealId: meal.id.toString(),
      weekday: 1,
    });
    expect(result.isRight()).toBe(true);
    const found = await new GetWeeklyMenuUseCase(menus).execute(
      menu.id.toString(),
    );
    expect(
      found.isRight() && found.value.menu.entries[0].meal?.id.equals(meal.id),
    ).toBe(true);
  });

  it('refuses meals outside the day, duplicates and unknown references', async () => {
    const menu = await createMenu();
    const meal = makeMeal({ date: new Date('2026-12-10T00:00:00.000Z') });
    meals.items.push(meal);
    const sut = new AddMealToWeeklyMenuUseCase(menus, meals);
    const id = menu.id.toString();
    expect(
      (
        await sut.execute({
          weeklyMenuId: id,
          mealId: meal.id.toString(),
          weekday: 1,
        })
      ).value,
    ).toBeInstanceOf(MealDateOutsideDayError);
    expect(
      (
        await sut.execute({
          weeklyMenuId: id,
          mealId: meal.id.toString(),
          weekday: 3,
        })
      ).isRight(),
    ).toBe(true);
    expect(
      (
        await sut.execute({
          weeklyMenuId: id,
          mealId: meal.id.toString(),
          weekday: 3,
        })
      ).value,
    ).toBeInstanceOf(MealAlreadyInMenuError);
    expect(
      (await sut.execute({ weeklyMenuId: id, mealId: 'missing', weekday: 3 }))
        .value,
    ).toBeInstanceOf(ResourceNotFoundError);
    expect(
      (
        await sut.execute({
          weeklyMenuId: 'missing',
          mealId: meal.id.toString(),
          weekday: 3,
        })
      ).value,
    ).toBeInstanceOf(ResourceNotFoundError);
  });

  it('removes an entry while keeping the meal', async () => {
    const menu = await createMenu();
    const meal = makeMeal({ date: new Date('2026-12-07T00:00:00.000Z') });
    meals.items.push(meal);
    const added = await new AddMealToWeeklyMenuUseCase(menus, meals).execute({
      weeklyMenuId: menu.id.toString(),
      mealId: meal.id.toString(),
      weekday: 0,
    });
    if (added.isLeft()) throw added.value;
    const sut = new RemoveMealFromWeeklyMenuUseCase(menus);
    expect(
      (
        await sut.execute(menu.id.toString(), added.value.entry.id.toString())
      ).isRight(),
    ).toBe(true);
    expect(menu.entries).toHaveLength(0);
    expect(meals.items).toHaveLength(1);
    expect(
      (await sut.execute(menu.id.toString(), 'missing')).value,
    ).toBeInstanceOf(ResourceNotFoundError);
  });

  it('edits the title, lists and deletes menus', async () => {
    const menu = await createMenu();
    await createMenu('2026-12-14');
    expect(
      (
        await new EditWeeklyMenuUseCase(menus).execute(
          menu.id.toString(),
          'Nova',
        )
      ).isRight(),
    ).toBe(true);
    expect(menu.title).toBe('Nova');
    expect(
      (await new FetchWeeklyMenusUseCase(menus).execute(1)).map((m) =>
        m.dateOf(0),
      ),
    ).toEqual(['2026-12-14', '2026-12-07']);
    expect(
      (
        await new DeleteWeeklyMenuUseCase(menus).execute(menu.id.toString())
      ).isRight(),
    ).toBe(true);
    expect(
      (await new GetWeeklyMenuUseCase(menus).execute(menu.id.toString())).value,
    ).toBeInstanceOf(ResourceNotFoundError);
    expect(
      (
        await new EditWeeklyMenuUseCase(menus).execute('missing', null)
      ).isLeft(),
    ).toBe(true);
  });
});
