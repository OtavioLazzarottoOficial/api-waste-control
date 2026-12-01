import { describe, expect, it } from "vitest";
import { dayLabel, dayNumber, periodMetrics } from "./dashboardMetrics";
import type { Meal } from "../models/meal.model";
import type { Waste } from "../models/waste.model";
import { ReasonType } from "../schemas/wasteFormZodSchema";

const meals: Meal[] = [
  { id: "m1", date: "2026-11-10T12:00:00Z", turn: "DINNER", mealItems: [{ id: "i1", foodId: "f1", quantityServed: 1000, quantityConsumed: 800, food: { id: "f1", name: "Arroz" } }] },
  { id: "m2", date: "2026-11-11T12:00:00Z", turn: "AFTERNOON", mealItems: [{ id: "i2", foodId: "f2", quantityServed: 500, quantityConsumed: 450, food: { id: "f2", name: "Feijão" } }] },
  { id: "m3", date: "2026-11-09T12:00:00Z", turn: "DINNER", mealItems: [{ id: "i3", foodId: "f1", quantityServed: 200, quantityConsumed: 100 }] },
];
const wastes: Waste[] = [
  { mealItemId: "i1", quantity: 200, reason: ReasonType.LEFTOVER, createdAt: "2026-11-20T12:00:00Z" },
  { mealItemId: "i2", quantity: 50, reason: ReasonType.ITSPOILED },
  { mealItemId: "i3", quantity: 100, reason: ReasonType.LEFTOVER },
];

describe("dashboard metrics", () => {
  it("uses meal dates for totals, trend, reasons and turns", () => {
    const result = periodMetrics(meals, wastes, "2026-11-10", "2026-11-11");
    expect(result.served).toBe(1500);
    expect(result.consumed).toBe(1250);
    expect(result.wasted).toBe(250);
    expect(result.byReason.map((entry) => [entry.count, entry.weight])).toEqual([[1, 200], [1, 50], [0, 0]]);
    expect(result.byTurn.map((entry) => [entry.served, entry.wasted])).toEqual([[500, 50], [1000, 200]]);
    expect(result.trend.map((entry) => entry.weight)).toEqual([200, 50]);
    expect(result.topFoods).toEqual([["Arroz", 200], ["Feijão", 50]]);
  });
  it("handles empty periods and compares equal length dates across months", () => {
    const result = periodMetrics(meals, wastes, "2026-12-01", "2026-12-07");
    expect(result.wasted).toBe(0);
    expect(result.served).toBe(0);
    expect(result.trend).toHaveLength(7);
    expect(dayLabel(dayNumber("2026-12-01") - 7)).toBe("2026-11-24");
  });
});
