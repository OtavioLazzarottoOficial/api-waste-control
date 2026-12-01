import {
  WeeklyMenu,
  WeeklyMenuEntry,
} from '@/domain/enterprise/entities/weekly-menu';

export abstract class WeeklyMenusRepository {
  /** Retorna o cardápio com as entradas, refeições, itens e alimentos. */
  abstract findById(id: string): Promise<WeeklyMenu | null>;
  abstract findByWeekStart(weekStart: Date): Promise<WeeklyMenu | null>;
  /** Lista paginada (20 por página), da semana mais recente para a mais antiga, sem entradas. */
  abstract findMany(page: number): Promise<WeeklyMenu[]>;
  abstract create(menu: WeeklyMenu): Promise<void>;
  abstract save(menu: WeeklyMenu): Promise<void>;
  abstract delete(menu: WeeklyMenu): Promise<void>;
  abstract hasMeal(weeklyMenuId: string, mealId: string): Promise<boolean>;
  abstract addEntry(entry: WeeklyMenuEntry): Promise<void>;
  /** Remove a entrada; retorna `false` se ela não pertence ao cardápio. */
  abstract removeEntry(weeklyMenuId: string, entryId: string): Promise<boolean>;
}
