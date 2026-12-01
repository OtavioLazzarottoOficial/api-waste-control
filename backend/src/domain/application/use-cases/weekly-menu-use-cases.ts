import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/erros/errors/resource-not-found-error';
import {
  Weekday,
  WeeklyMenu,
  WeeklyMenuEntry,
} from '@/domain/enterprise/entities/weekly-menu';
import { WeeklyMenusRepository } from '../repositories/weekly-menus-repository';
import { MealsRepository } from '../repositories/meals-repository';
import { InvalidWeekStartError } from './errors/invalid-week-start-error';
import { WeeklyMenuAlreadyExistsError } from './errors/weekly-menu-already-exists-error';
import { MealDateOutsideDayError } from './errors/meal-date-outside-day-error';
import { MealAlreadyInMenuError } from './errors/meal-already-in-menu-error';

/** Converte AAAA-MM-DD em meia-noite UTC; retorna null se a data for inválida. */
export function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
    ? null
    : date;
}

const normalizeTitle = (title?: string | null) =>
  title?.trim() ? title.trim() : null;

@Injectable()
export class CreateWeeklyMenuUseCase {
  constructor(private readonly menus: WeeklyMenusRepository) {}

  async execute(input: {
    weekStart: string;
    title?: string | null;
    userId: string;
  }): Promise<
    Either<
      InvalidWeekStartError | WeeklyMenuAlreadyExistsError,
      { menu: WeeklyMenu }
    >
  > {
    const weekStart = parseIsoDate(input.weekStart);
    if (!weekStart || weekStart.getUTCDay() !== 1)
      return left(new InvalidWeekStartError());
    if (await this.menus.findByWeekStart(weekStart))
      return left(new WeeklyMenuAlreadyExistsError());
    const menu = WeeklyMenu.create({
      weekStart,
      title: normalizeTitle(input.title),
      userId: new UniqueEntityID(input.userId),
    });
    await this.menus.create(menu);
    return right({ menu });
  }
}

@Injectable()
export class FetchWeeklyMenusUseCase {
  constructor(private readonly menus: WeeklyMenusRepository) {}
  execute(page: number) {
    return this.menus.findMany(page);
  }
}

@Injectable()
export class GetWeeklyMenuUseCase {
  constructor(private readonly menus: WeeklyMenusRepository) {}
  async execute(
    id: string,
  ): Promise<Either<ResourceNotFoundError, { menu: WeeklyMenu }>> {
    const menu = await this.menus.findById(id);
    return menu ? right({ menu }) : left(new ResourceNotFoundError());
  }
}

@Injectable()
export class EditWeeklyMenuUseCase {
  constructor(private readonly menus: WeeklyMenusRepository) {}
  async execute(
    id: string,
    title: string | null,
  ): Promise<Either<ResourceNotFoundError, {}>> {
    const menu = await this.menus.findById(id);
    if (!menu) return left(new ResourceNotFoundError());
    menu.title = normalizeTitle(title);
    await this.menus.save(menu);
    return right({});
  }
}

@Injectable()
export class DeleteWeeklyMenuUseCase {
  constructor(private readonly menus: WeeklyMenusRepository) {}
  async execute(id: string): Promise<Either<ResourceNotFoundError, {}>> {
    const menu = await this.menus.findById(id);
    if (!menu) return left(new ResourceNotFoundError());
    await this.menus.delete(menu);
    return right({});
  }
}

@Injectable()
export class AddMealToWeeklyMenuUseCase {
  constructor(
    private readonly menus: WeeklyMenusRepository,
    private readonly meals: MealsRepository,
  ) {}

  async execute(input: {
    weeklyMenuId: string;
    mealId: string;
    weekday: Weekday;
  }): Promise<
    Either<
      ResourceNotFoundError | MealDateOutsideDayError | MealAlreadyInMenuError,
      { entry: WeeklyMenuEntry }
    >
  > {
    const menu = await this.menus.findById(input.weeklyMenuId);
    if (!menu) return left(new ResourceNotFoundError());
    const meal = await this.meals.findById(input.mealId);
    if (!meal) return left(new ResourceNotFoundError());
    if (meal.date.toISOString().slice(0, 10) !== menu.dateOf(input.weekday))
      return left(new MealDateOutsideDayError());
    if (await this.menus.hasMeal(input.weeklyMenuId, input.mealId))
      return left(new MealAlreadyInMenuError());
    const entry = WeeklyMenuEntry.create({
      weeklyMenuId: menu.id,
      mealId: meal.id,
      weekday: input.weekday,
    });
    await this.menus.addEntry(entry);
    return right({ entry });
  }
}

@Injectable()
export class RemoveMealFromWeeklyMenuUseCase {
  constructor(private readonly menus: WeeklyMenusRepository) {}
  async execute(
    weeklyMenuId: string,
    entryId: string,
  ): Promise<Either<ResourceNotFoundError, {}>> {
    return (await this.menus.removeEntry(weeklyMenuId, entryId))
      ? right({})
      : left(new ResourceNotFoundError());
  }
}
