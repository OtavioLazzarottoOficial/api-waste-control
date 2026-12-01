import { Weekday, WeeklyMenu } from '@/domain/enterprise/entities/weekly-menu';
import { MealPresenter } from './meal-presenter';

const WEEKDAY_NAMES = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
];

export class WeeklyMenuPresenter {
  static summary(menu: WeeklyMenu) {
    return {
      id: menu.id.toString(),
      weekStart: menu.dateOf(0),
      weekEnd: menu.dateOf(6),
      title: menu.title,
      createdAt: menu.createdAt,
      updatedAt: menu.updatedAt,
    };
  }

  static details(menu: WeeklyMenu) {
    return {
      ...WeeklyMenuPresenter.summary(menu),
      days: ([0, 1, 2, 3, 4, 5, 6] as Weekday[]).map((weekday) => ({
        weekday,
        name: WEEKDAY_NAMES[weekday],
        date: menu.dateOf(weekday),
        entries: menu.entries
          .filter((entry) => entry.weekday === weekday)
          .map((entry) => ({
            id: entry.id.toString(),
            mealId: entry.mealId.toString(),
            meal: entry.meal ? MealPresenter.toHttp(entry.meal) : null,
          })),
      })),
    };
  }
}
