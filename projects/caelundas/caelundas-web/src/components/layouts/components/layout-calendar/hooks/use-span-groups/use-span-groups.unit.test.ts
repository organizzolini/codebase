import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../testing/calendar/calendar-groups";

import { useSpanGroups } from "./use-span-groups";

import type { EventSpan } from "../../../../../calendar-frame/events-api.types";

const MONTH = { first: "2026-03-01", last: "2026-03-31" };
const WEEK = { first: "2026-03-08", last: "2026-03-14" };
const OPTIONS = { groupColors: undefined, timeZone: "UTC" };

/** The hook over one group with an event through the month and two more through the week. */
function renderSpanGroups(
  spans: readonly EventSpan[],
): ReturnType<typeof useSpanGroups> {
  return renderHook(() => useSpanGroups(OPTIONS), {
    wrapper: ({ children }: Readonly<{ children: ReactNode }>) =>
      createElement(CalendarGroupsHarness, {
        children,
        grouping: { facets: ["body"] },
        groups: [
          createLoadedGroup("Mars", {
            days: { "2026-03-10": 5 },
            spanCounts: [1, 3],
          }),
        ],
        spans,
      }),
  }).result.current;
}

describe(useSpanGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSpanGroups(OPTIONS));

    expect(result.current).toStrictEqual({
      isUnread: expect.any(Function),
      toCellGroups: expect.any(Function),
      toSpanGroups: expect.any(Function),
    });
    expect(
      result.current.toSpanGroups({ place: "m2026-03-01", span: MONTH }),
    ).toStrictEqual([]);
  });

  it("draws a span's groups, less those of the span left out", () => {
    const { toSpanGroups } = renderSpanGroups([MONTH, WEEK]);

    expect(
      toSpanGroups({ leftOut: MONTH, place: "w2026-03-08", span: WEEK }),
    ).toMatchObject([{ count: 2, label: "Mars" }]);
  });

  it("gives null until its span, and the one left out, are counted", () => {
    const { toSpanGroups } = renderSpanGroups([WEEK]);
    const band = { place: "w2026-03-08", span: WEEK };

    expect(toSpanGroups(band)).not.toBeNull();
    expect(toSpanGroups({ ...band, leftOut: MONTH })).toBeNull();
  });

  it("draws a cell's groups, less those of the bar above it", () => {
    const { toCellGroups } = renderSpanGroups([MONTH, WEEK]);

    expect(toCellGroups("2026-03-10", WEEK)).toMatchObject([
      { count: 2, label: "Mars" },
    ]);
  });

  it("gives null for a cell until the bar above it is counted", () => {
    expect(
      renderSpanGroups([MONTH]).toCellGroups("2026-03-10", WEEK),
    ).toBeNull();
  });
});
