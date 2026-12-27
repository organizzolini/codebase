import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../../../testing/calendar/calendar-groups";

import { useBandGroups } from "./use-band-groups";

import type { EventSpan } from "../../../../../../../../../calendar-frame/events-api.types";

const MONTH = { first: "2026-03-01", last: "2026-03-31" };
const WEEK = { first: "2026-03-08", last: "2026-03-14" };
const OPTIONS = { groupColors: undefined, timeZone: "UTC" };

/** The hook over one group with an event through the month and two more through the week. */
function renderBandGroups(
  spans: readonly EventSpan[],
): ReturnType<typeof useBandGroups> {
  return renderHook(() => useBandGroups(OPTIONS), {
    wrapper: ({ children }: Readonly<{ children: ReactNode }>) =>
      createElement(CalendarGroupsHarness, {
        children,
        grouping: { levels: ["body"] },
        groups: [createLoadedGroup("Mars", { spanCounts: [1, 3] })],
        spans,
      }),
  }).result.current;
}

describe(useBandGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useBandGroups(OPTIONS));

    expect(result.current).toStrictEqual({
      toBandGroups: expect.any(Function),
    });
    expect(
      result.current.toBandGroups({ place: "m2026-03-01", span: MONTH }),
    ).toStrictEqual([]);
  });

  it("draws a span's groups, less those of the span left out", () => {
    const { toBandGroups } = renderBandGroups([MONTH, WEEK]);

    expect(
      toBandGroups({ leftOut: MONTH, place: "w2026-03-08", span: WEEK }),
    ).toMatchObject([{ count: 2, label: "Mars" }]);
  });

  it("gives null until its span, and the one left out, are counted", () => {
    const { toBandGroups } = renderBandGroups([WEEK]);
    const band = { place: "w2026-03-08", span: WEEK };

    expect(toBandGroups(band)).not.toBeNull();
    expect(toBandGroups({ ...band, leftOut: MONTH })).toBeNull();
  });
});
