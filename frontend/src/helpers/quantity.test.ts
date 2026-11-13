import { describe, expect, it } from "vitest";
import { formatWeight } from "./quantity";

describe("formatWeight", () => {
  it("formats grams and converts kilograms without losing stored precision", () => {
    expect(formatWeight(1.5)).toBe("1,5 g");
    expect(formatWeight(999.99)).toBe("999,99 g");
    expect(formatWeight(1000)).toBe("1 kg");
    expect(formatWeight(2000)).toBe("2 kg");
    expect(formatWeight(1000.01)).toBe("1,00001 kg");
    expect(formatWeight(0.3 - 0.2)).toBe("0,1 g");
  });
});
