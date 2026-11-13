import type { Meal } from "../models/meal.model";
import type { Waste } from "../models/waste.model";

const DAY = 86400000;
export function dayNumber(date: string): number {
  return Date.parse(`${date.slice(0, 10)}T00:00:00Z`) / DAY;
}
export function dayLabel(day: number): string {
  return new Date(day * DAY).toISOString().slice(0, 10);
}
export function periodMetrics(meals: Meal[], wastes: Waste[], start: string, end: string) {
  const first = dayNumber(start), last = dayNumber(end);
  const selectedMeals = meals.filter((meal) => dayNumber(meal.date) >= first && dayNumber(meal.date) <= last);
  const items = new Map<string, { meal: Meal; food: string }>();
  for (const meal of selectedMeals) for (const item of meal.mealItems ?? []) {
    if (item.id) items.set(item.id, { meal, food: item.food?.name ?? "Alimento" });
  }
  const selectedWastes = wastes.filter((waste) => items.has(waste.mealItemId));
  const served = selectedMeals.reduce((sum, meal) => sum + (meal.mealItems ?? []).reduce((total, item) => total + Number(item.quantityServed), 0), 0);
  const consumed = selectedMeals.reduce((sum, meal) => sum + (meal.mealItems ?? []).reduce((total, item) => total + Number(item.quantityConsumed), 0), 0);
  const wasted = selectedWastes.reduce((sum, waste) => sum + Number(waste.quantity), 0);
  const byReason = (["LEFTOVER", "ITSPOILED", "ERROR_PREPARATION"] as const).map((reason) => {
    const matching = selectedWastes.filter((waste) => waste.reason === reason);
    return { reason, count: matching.length, weight: matching.reduce((sum, waste) => sum + Number(waste.quantity), 0) };
  });
  const foodWeights = new Map<string, number>();
  for (const waste of selectedWastes) {
    const food = items.get(waste.mealItemId)!.food;
    foodWeights.set(food, (foodWeights.get(food) ?? 0) + Number(waste.quantity));
  }
  const byTurn = (["DINNER", "AFTERNOON"] as const).map((turn) => {
    const turnMeals = selectedMeals.filter((meal) => meal.turn === turn);
    const turnServed = turnMeals.reduce((sum, meal) => sum + (meal.mealItems ?? []).reduce((n, item) => n + Number(item.quantityServed), 0), 0);
    const turnWaste = selectedWastes.filter((waste) => items.get(waste.mealItemId)?.meal.turn === turn).reduce((n, waste) => n + Number(waste.quantity), 0);
    return { turn, served: turnServed, wasted: turnWaste, count: turnMeals.length };
  });
  const days = last - first + 1;
  const bucketSize = Math.max(1, Math.ceil(days / 7));
  const trend = [];
  for (let day = first; day <= last; day += bucketSize) {
    const until = Math.min(last, day + bucketSize - 1);
    const weight = selectedWastes.filter((waste) => { const d = dayNumber(items.get(waste.mealItemId)!.meal.date); return d >= day && d <= until; }).reduce((n, waste) => n + Number(waste.quantity), 0);
    trend.push({ start: dayLabel(day), end: dayLabel(until), weight });
  }
  return { meals: selectedMeals, wastes: selectedWastes, served, consumed, wasted, byReason, byTurn, trend, topFoods: [...foodWeights].sort((a,b) => b[1] - a[1]).slice(0, 3) };
}
