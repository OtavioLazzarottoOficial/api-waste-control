import { describe, expect, it } from "vitest";
import { TURN_OPTIONS, turnLabel } from "./turns";

describe("turnLabel", () => {
  it("maps AFTERNOON to Almoço and DINNER to Jantar", () => {
    expect(turnLabel("AFTERNOON")).toBe("Almoço");
    expect(turnLabel("DINNER")).toBe("Jantar");
  });

  it("handles unknown values", () => {
    expect(turnLabel(undefined)).toBe("Turno desconhecido");
    expect(turnLabel("BREAKFAST")).toBe("Turno desconhecido");
  });

  it("lists options with the value matching each label", () => {
    expect(TURN_OPTIONS).toEqual([
      { value: "AFTERNOON", label: "Almoço" },
      { value: "DINNER", label: "Jantar" },
    ]);
  });
});
