import type { Meal } from "./meal.model";

export interface WeeklyMenuSummary {
  id: string;
  weekStart: string;
  weekEnd: string;
  title: string | null;
}

export interface WeeklyMenuDay {
  weekday: number;
  name: string;
  date: string;
  entries: { id: string; mealId: string; meal: Meal | null }[];
}

export interface WeeklyMenuDetails extends WeeklyMenuSummary {
  days: WeeklyMenuDay[];
}
