import { describe, expect, it } from "vitest";

import { readChartsState } from "./use-chart-list.utilities";

const BASE = {
  grouped: { groups: [], hasLoaded: false, rows: [] },
  levels: { error: null, isLoading: true },
  read: { data: undefined, status: "loading" },
  timeZone: "America/New_York",
} as const;

describe(readChartsState, () => {
  it("is not loaded while the metrics or the groups are not in", () => {
    expect(readChartsState(BASE)).toStrictEqual({
      isLoaded: false,
      status: "loading",
      timeZone: "America/New_York",
    });
  });

  it("fails when the groups failed with none to draw, and not when some are", () => {
    const failed = {
      ...BASE,
      levels: { error: new Error("down"), isLoading: false },
    };

    expect(readChartsState(failed).status).toBe("error");
    expect(
      readChartsState({
        ...failed,
        grouped: { ...BASE.grouped, hasLoaded: true },
      }).status,
    ).toBe("loading");
  });
});
