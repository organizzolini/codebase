import { describe, expect, it } from "vitest";

import { getMonthGrid } from "./use-month.utilities";

const MARCH = new Date("2026-03-10T12:00:00Z");

describe(getMonthGrid, () => {
  it("draws whole weeks from the Sunday on or before the first to the Saturday on or after the last", () => {
    const grid = getMonthGrid(MARCH);

    expect(grid.firstDay).toBe("2026-03-01");
    expect(grid.lastDay).toBe("2026-03-31");
    expect(grid.weeks).toHaveLength(5);
    expect(grid.weeks[0]?.[0]).toBe("2026-03-01");
    expect(grid.weeks.at(-1)?.at(-1)).toBe("2026-04-04");
  });

  it("starts before the first when the month does not begin on a Sunday", () => {
    const grid = getMonthGrid(new Date("2026-04-10T12:00:00Z"));

    expect(grid.weeks[0]?.[0]).toBe("2026-03-29");
  });
});
