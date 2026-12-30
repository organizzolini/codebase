import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../testing/calendar/calendar-groups";

import { useCellGroups } from "./use-cell-groups";

import type { ReactNode } from "react";

const WEEK = { first: "2026-03-08", last: "2026-03-14" };
const DAY = "2026-03-10";
// Two of the first group's three events that day run through the week; every one of the second's does.
const GROUPS = [
  createLoadedGroup("Aspect", { days: { [DAY]: 3 }, spanCounts: [2] }),
  createLoadedGroup("Sign", { days: { [DAY]: 1 }, spanCounts: [1] }),
];

function GroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return createElement(CalendarGroupsHarness, {
    children,
    groups: GROUPS,
    spans: [WEEK],
  });
}

function readGroups(period: string): ReturnType<typeof useCellGroups> {
  return renderHook(
    () =>
      useCellGroups({
        groupColors: undefined,
        leftOut: WEEK,
        period,
        timeZone: "UTC",
      }),
    { wrapper: GroupsWrapper },
  ).result.current;
}

describe(useCellGroups, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useCellGroups({
        groupColors: undefined,
        leftOut: WEEK,
        period: DAY,
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({ groups: [] });
  });

  it("counts a day's events less those the bar around it draws", () => {
    expect(
      readGroups(DAY).groups.map(({ count, id }) => [id, count]),
    ).toStrictEqual([["/0:Aspect", 1]]);
  });
});
