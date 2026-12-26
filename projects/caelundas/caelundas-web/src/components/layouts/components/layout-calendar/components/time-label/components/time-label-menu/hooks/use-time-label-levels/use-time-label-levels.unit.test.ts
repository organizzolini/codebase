import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTimeLabelLevels } from "./use-time-label-levels";

describe(useTimeLabelLevels, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTimeLabelLevels());

    expect(result.current).toStrictEqual({
      listTimeLabelLevelItems: expect.anything(),
    });
  });

  it("lists every level from the day up, marking the current one", () => {
    const { result } = renderHook(() => useTimeLabelLevels());

    expect(
      result.current
        .listTimeLabelLevelItems("month")
        .map(({ isCurrent, label, level }) => [level, label, isCurrent]),
    ).toStrictEqual([
      ["day", "Open day", false],
      ["week", "Open week", false],
      ["month", "Open month (current)", true],
      ["year", "Open year", false],
    ]);
  });

  it("marks no level current for a level it does not open", () => {
    const { result } = renderHook(() => useTimeLabelLevels());

    expect(
      result.current
        .listTimeLabelLevelItems("hour")
        .some(({ isCurrent }) => isCurrent),
    ).toBe(false);
  });
});
