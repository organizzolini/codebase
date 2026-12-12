import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../testing/calendar/calendar-api";
import { createBusyEvents } from "../../../../testing/calendar/calendar-fixture";

import { useCalendarPages } from "./use-calendar-pages";

import type { FollowingPages } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-loader.types";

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
    query: {
      days: ["2026-03-12", "2026-03-12"],
      page: { flat: true, number: 1, size: 3 },
    },
    settle: {
      dataset: {
        count: 10,
        end: new Date("2026-03-30T00:00:00.000Z"),
        start: new Date("2026-03-01T00:00:00.000Z"),
        timezone: "UTC",
      },
      filtered: false,
      visible: PERIOD,
    },
  };
}

describe(useCalendarPages, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useCalendarPages({ emptiness: null, events: [], following: null }),
    );

    expect(result.current).toStrictEqual({
      emptiness: null,
      events: [],
      firstPosition: undefined,
      following: null,
      isLoadingMore: false,
    });
  });

  it("places the first row of the page in the whole list", () => {
    const { result } = renderHook(() =>
      useCalendarPages({
        emptiness: null,
        events: [],
        following: null,
        page: { count: 4, number: 3, size: 25, total: 90 },
      }),
    );

    expect(result.current.firstPosition).toBe(51);
  });

  it("returns the loaded events alone when no page follows", () => {
    const { result } = renderHook(() =>
      useCalendarPages({ emptiness: null, events: [], following: null }),
    );

    expect(result.current.events).toStrictEqual([]);
  });

  it("adds each following page to the loaded events, until the last, never past it", async () => {
    const api = serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 10),
    });
    const following = follow(2);
    const { result } = renderHook(() =>
      useCalendarPages({ emptiness: null, events: [], following }),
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

  it("names why the days are empty once every page is in and none shows, not before", async () => {
    serveCalendarApi({
      events: createBusyEvents("2026-03-05T14:00:00.000Z", 10),
    });

    const following = follow(2);
    const { result } = renderHook(() =>
      useCalendarPages({ emptiness: null, events: [], following }),
    );

    expect(result.current.emptiness).toBeNull();

    await waitFor(() => {
      expect(result.current.emptiness).toStrictEqual({ kind: "match" });
    });
  });

  it("draws no notice when a later page shows an event", async () => {
    serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 10),
    });

    const following = follow(2);
    const { result } = renderHook(() =>
      useCalendarPages({ emptiness: null, events: [], following }),
    );

    await waitFor(() => {
      expect(result.current.isLoadingMore).toBe(false);
    });

    expect(result.current.emptiness).toBeNull();
  });

  it("drops the pages of a load a new one replaced", async () => {
    serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 10),
    });

    const first: { following: FollowingPages | null } = {
      following: follow(2),
    };
    const { rerender, result } = renderHook(
      ({ following }) =>
        useCalendarPages({ emptiness: null, events: [], following }),
      { initialProps: first },
    );

    rerender({ following: null });

    await Promise.resolve();

    expect(result.current.events).toStrictEqual([]);
  });

  it("keeps the pages of the load that replaced one still reading, not the first's", async () => {
    serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 10),
    });

    const { rerender, result } = renderHook(
      ({ following }) =>
        useCalendarPages({ emptiness: null, events: [], following }),
      { initialProps: { following: follow(2) } },
    );

    rerender({ following: follow(3) });

    await waitFor(() => {
      expect(result.current.isLoadingMore).toBe(false);
    });

    expect(result.current.events.map((event) => event.id)).toStrictEqual([
      "event-busy-7",
      "event-busy-8",
      "event-busy-9",
      "event-busy-10",
    ]);
  });

  it("names why the days are empty again once a new load's pages are in", async () => {
    serveCalendarApi({
      events: createBusyEvents("2026-03-05T14:00:00.000Z", 10),
    });

    const { rerender, result } = renderHook(
      ({ following }) =>
        useCalendarPages({ emptiness: null, events: [], following }),
      { initialProps: { following: follow(2) } },
    );

    await waitFor(() => {
      expect(result.current.emptiness).toStrictEqual({ kind: "match" });
    });

    rerender({ following: follow(3) });

    await waitFor(() => {
      expect(result.current.isLoadingMore).toBe(false);
    });

    expect(result.current.emptiness).toStrictEqual({ kind: "match" });
  });

  it("throws a page that failed to read, for the route's error view", async () => {
    const api = serveCalendarApi();

    api.fail("The API is down");

    const following = follow(2);
    const { result } = renderHook(() => {
      try {
        return useCalendarPages({ emptiness: null, events: [], following });
      } catch (error) {
        return { error };
      }
    });

    await waitFor(() => {
      expect(result.current).toHaveProperty("error");
    });
  });
});
