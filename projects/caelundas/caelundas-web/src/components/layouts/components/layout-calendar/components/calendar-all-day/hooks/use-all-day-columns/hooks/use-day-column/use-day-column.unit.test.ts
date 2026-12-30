import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useDayColumn } from "./use-day-column";

import type { UseDayColumnProperties } from "./use-day-column.types";

const DAY = "2026-03-03";
const SPAN = { first: "2026-03-02", last: "2026-03-04" };

describe(useDayColumn, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useDayColumn({ toSpanGroups: () => [] }),
    );

    expect(result.current).toStrictEqual({ toColumn: expect.any(Function) });
  });

  it("leaves what runs through the whole week out of its day", () => {
    const toSpanGroups = vi.fn<UseDayColumnProperties["toSpanGroups"]>(
      () => [],
    );
    const { result } = renderHook(() => useDayColumn({ toSpanGroups }));

    expect(
      result.current.toColumn(DAY, { first: "2026-03-01", last: "2026-03-07" }),
    ).toStrictEqual({ day: DAY, groups: [], place: `a${DAY}` });
    expect(toSpanGroups).toHaveBeenCalledExactlyOnceWith({
      leftOut: { first: "2026-02-28", last: "2026-03-08" },
      place: `a${DAY}`,
      span: SPAN,
    });
  });

  it("leaves nothing out of a day shown alone, unread while its counts are", () => {
    const toSpanGroups = vi.fn<UseDayColumnProperties["toSpanGroups"]>(
      () => null,
    );
    const { result } = renderHook(() => useDayColumn({ toSpanGroups }));

    expect(
      result.current.toColumn(DAY, { first: DAY, last: DAY }).groups,
    ).toBeNull();
    expect(toSpanGroups).toHaveBeenCalledExactlyOnceWith({
      leftOut: undefined,
      place: `a${DAY}`,
      span: SPAN,
    });
  });
});
