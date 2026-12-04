import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableGroupData } from "./use-table-group-data";

const OPTIONS = {
  anchor: new Date(Date.UTC(2026, 2, 4)),
  dayCount: 30,
  events: [],
  facets: [],
  fields: [],
  grouping: [],
  sort: undefined,
  timeZone: "UTC",
};

describe(useTableGroupData, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTableGroupData(OPTIONS));

    expect(result.current).toStrictEqual({
      firstPath: [],
      groupIds: [],
      groupLevels: [],
      groups: [],
      levelIcons: [],
      listed: [],
      resetKey: expect.any(String) as unknown,
    });
  });

  it("changes its reset key when the range changes", () => {
    const first = renderHook(() => useTableGroupData(OPTIONS));
    const second = renderHook(() =>
      useTableGroupData({ ...OPTIONS, dayCount: 7 }),
    );

    expect(first.result.current.resetKey).not.toBe(
      second.result.current.resetKey,
    );
  });
});
