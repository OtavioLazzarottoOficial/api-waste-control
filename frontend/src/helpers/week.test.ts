import { describe, expect, it } from "vitest";
import { displayIsoDate, mondayOf } from "./week";

describe("mondayOf", () => {
  it("returns the Monday of the week (weeks start on Monday)", () => {
    expect(mondayOf("2026-12-07")).toBe("2026-12-07");
    expect(mondayOf("2026-12-10")).toBe("2026-12-07");
    expect(mondayOf("2026-12-13")).toBe("2026-12-07");
    expect(mondayOf("2026-12-14T15:00:00.000Z")).toBe("2026-12-14");
  });

  it("formats ISO dates in pt-BR order", () => {
    expect(displayIsoDate("2026-12-07")).toBe("07/12/2026");
  });
});
