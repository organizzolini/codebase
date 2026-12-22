import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { useFindStretches } from "./use-find-stretches";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";

/** An event of 4 March from one time to another. */
function between(id: string, from: string, to = from): CalendarEventRecord {
  return createRecord(id, `2026-03-04T${from}:00Z`, `2026-03-04T${to}:00Z`);
}

/** The ids of each stretch and of the events outside every one, at a limit. */
function find(
  events: readonly CalendarEventRecord[],
  limit = 1,
): { quiet: string[]; stretches: string[][] } {
  const { quiet, stretches } = renderHook(() =>
    useFindStretches(),
  ).result.current.findStretches(events, limit);

  return {
    quiet: quiet.map((event) => event.id),
    stretches: stretches.map((stretch) =>
      [...stretch].map((event) => event.id),
    ),
  };
}

describe(useFindStretches, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFindStretches());

    expect(result.current).toStrictEqual({
      findStretches: expect.any(Function),
    });
  });

  it("joins an open event to the crowd its open side reaches", () => {
    const early = between("early", "08:00", "09:00");
    const late = between("late", "12:00", "13:00");

    expect(find([{ ...early, end: null }, late])).toStrictEqual({
      quiet: [],
      stretches: [["early", "late"]],
    });
    expect(find([{ ...late, start: null }, early])).toStrictEqual({
      quiet: [],
      stretches: [["late", "early"]],
    });
  });

  it("keeps each member the same across renders", () => {
    const { rerender, result } = renderHook(() => useFindStretches());
    const first = result.current;

    rerender();

    expect(result.current.findStretches).toBe(first.findStretches);
  });

  it("makes a stretch only where more than the limit stand side by side", () => {
    const events = [
      between("a", "10:00", "11:00"),
      between("b", "10:00", "11:00"),
      between("c", "15:00", "16:00"),
    ];

    expect(find(events)).toStrictEqual({
      quiet: ["c"],
      stretches: [["a", "b"]],
    });
    expect(find(events, 2)).toStrictEqual({
      quiet: ["a", "b", "c"],
      stretches: [],
    });
  });

  it("keeps a time crowded while events keep it over the limit", () => {
    const events = [
      between("a", "10:00", "12:00"),
      between("b", "10:00", "10:30"),
      between("c", "10:15", "11:00"),
      // Starts while a and c still stand, and ends before both.
      between("d", "10:45", "10:50"),
      // c has ended, so only a stands beside it: not crowded.
      between("e", "11:45", "12:30"),
    ];

    expect(find(events, 2)).toStrictEqual({
      quiet: ["e"],
      stretches: [["a", "b", "c", "d"]],
    });
  });

  it("counts an event as at least half an hour long", () => {
    expect(
      find([between("a", "10:00"), between("b", "10:29")]).stretches,
    ).toStrictEqual([["a", "b"]]);
    expect(
      find([between("a", "10:00"), between("b", "10:30")]).stretches,
    ).toStrictEqual([]);
  });

  it("parts two crowded times that only touch", () => {
    expect(
      find([
        between("a", "10:00", "11:00"),
        between("b", "10:00", "11:00"),
        between("c", "11:00", "12:00"),
        between("d", "11:00", "12:00"),
      ]).stretches,
    ).toStrictEqual([
      ["a", "b"],
      ["c", "d"],
    ]);
  });

  it("makes one stretch of two that one event reaches across", () => {
    expect(
      find([
        between("long", "10:00", "16:00"),
        between("a", "10:00", "11:00"),
        between("b", "15:00", "16:00"),
      ]),
    ).toStrictEqual({ quiet: [], stretches: [["long", "a", "b"]] });
  });
});
