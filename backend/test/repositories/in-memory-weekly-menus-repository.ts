import { WeeklyMenusRepository } from '@/domain/application/repositories/weekly-menus-repository';
import {
  WeeklyMenu,
  WeeklyMenuEntry,
} from '@/domain/enterprise/entities/weekly-menu';
import { InMemoryMealsRepository } from './in-memory-meals-repository';

export class InMemoryWeeklyMenusRepository implements WeeklyMenusRepository {
  public items: WeeklyMenu[] = [];

  constructor(private readonly meals?: InMemoryMealsRepository) {}

  async findById(id: string) {
    const menu = this.items.find((item) => item.id.toString() === id);
    if (!menu) return null;
    const entries = menu.entries.map((entry) =>
      WeeklyMenuEntry.create(
        {
          weeklyMenuId: entry.weeklyMenuId,
          mealId: entry.mealId,
          weekday: entry.weekday,
          meal: this.meals?.items.find((meal) => meal.id.equals(entry.mealId)),
          createdAt: entry.createdAt,
        },
        entry.id,
      ),
    );
    menu.entries.splice(
      0,
      menu.entries.length,
      ...entries.sort((a, b) => a.weekday - b.weekday),
    );
    return menu;
  }

  async findByWeekStart(weekStart: Date) {
    return (
      this.items.find(
        (item) => item.weekStart.getTime() === weekStart.getTime(),
      ) ?? null
    );
  }

  async findMany(page: number) {
    return [...this.items]
      .sort((a, b) => b.weekStart.getTime() - a.weekStart.getTime())
      .slice((page - 1) * 20, page * 20);
  }

  async create(menu: WeeklyMenu) {
    this.items.push(menu);
  }
  async save() {}
  async delete(menu: WeeklyMenu) {
    this.items = this.items.filter((item) => !item.id.equals(menu.id));
  }

  async hasMeal(weeklyMenuId: string, mealId: string) {
    const menu = this.items.find((item) => item.id.toString() === weeklyMenuId);
    return !!menu?.entries.some((entry) => entry.mealId.toString() === mealId);
  }

  async addEntry(entry: WeeklyMenuEntry) {
    this.items
      .find((item) => item.id.equals(entry.weeklyMenuId))
      ?.entries.push(entry);
  }

  async removeEntry(weeklyMenuId: string, entryId: string) {
    const menu = this.items.find((item) => item.id.toString() === weeklyMenuId);
    const index =
      menu?.entries.findIndex((entry) => entry.id.toString() === entryId) ?? -1;
    if (!menu || index < 0) return false;
    menu.entries.splice(index, 1);
    return true;
  }
}
