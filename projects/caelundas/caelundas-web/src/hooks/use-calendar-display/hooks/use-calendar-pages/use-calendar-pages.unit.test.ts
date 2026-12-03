import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api";
import { createBusyEvents } from "../../../../../testing/calendar/calendar-fixture";

import { useCalendarPages } from "./use-calendar-pages";

import type { FollowingPages } from "../../../../components/calendar-page/events-calendar/components/calendar-loader/calendar-loader.types";

const PERIOD = {
  end: new Date("2026-03-13T00:00:00.000Z"),
  start: new Date("2026-03-12T00:00:00.000Z"),
};

/**
 * What a loader leaves of ten events read three at a time, the first page in.
 */
function follow(first: number): FollowingPages {
  return {
    count: 4,
    next: first,
    query: { page: { flat: true, number: 1, size: 3 }, period: PERIOD },
  };
}

describe(useCalendarPages, () => {
  it("returns the loaded events alone when no page follows", () => {
    const { result } = renderHook(() =>
      useCalendarPages({ events: [], following: null }),
    );

    expect(result.current.events).toStrictEqual([]);
  });

  it("adds each following page to the loaded events, until the last, never past it", async () => {
    const api = serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 10),
    });
    const following = follow(2);
    const { result } = renderHook(() =>
      useCalendarPages({ events: [], following }),
    );

    await waitFor(() => {
      expect(result.current.events).toHaveLength(10 - 3);
    });

    expect(
      api.requests.eventPages.map((request) => request.page?.number),
    ).toStrictEqual([2, 3, 4]);
    expect(
      result.current.events.map((event) => event.id).slice(0, 2),
    ).toStrictEqual(["event-busy-4", "event-busy-5"]);
  });

  it("drops the pages of a load a new one replaced", async () => {
    serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 10),
    });

    const first: { following: FollowingPages | null } = {
      following: follow(2),
    };
    const { rerender, result } = renderHook(
      ({ following }) => useCalendarPages({ events: [], following }),
      { initialProps: first },
    );

    rerender({ following: null });

    await Promise.resolve();

    expect(result.current.events).toStrictEqual([]);
  });

  it("throws a page that failed to read, for the route's error view", async () => {
    const api = serveCalendarApi();

    api.fail("The API is down");

    const following = follow(2);
    const { result } = renderHook(() => {
      try {
        return useCalendarPages({ events: [], following });
      } catch (error) {
        return { error };
      }
    });

    await waitFor(() => {
      expect(result.current).toHaveProperty("error");
    });
  });
});
