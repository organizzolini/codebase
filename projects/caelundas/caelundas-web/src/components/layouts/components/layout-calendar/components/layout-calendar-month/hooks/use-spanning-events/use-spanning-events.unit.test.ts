import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";
import { findEventPage } from "../../../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.utilities";

import { useSpanningEvents } from "./use-spanning-events";

import type { EventPageRead } from "../../../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { GroupLevelsQuery } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.types";

vi.mock(
  import("../../../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.utilities"),
  async (importOriginal) => ({
    ...(await importOriginal()),
    findEventPage: vi.fn(),
  }),
);

const MARCH = new Date("2026-03-10T12:00:00Z");
const APRIL = new Date("2026-04-10T12:00:00Z");
const QUERY: GroupLevelsQuery = { days: ["2026-02-22", "2026-04-11"] };

function answer(id: string, count = 1): EventPageRead {
  return {
    events: [createRecord(id, "2026-03-01T00:00:00Z", "2026-03-31T00:00:00Z")],
    page: { count, limit: 500, page: 1, total: count },
  };
}

function defer(): {
  promise: Promise<EventPageRead>;
  reject: (error: Error) => void;
  resolve: (read: EventPageRead) => void;
} {
  let resolvePromise: (read: EventPageRead) => void = () => {};
  let rejectPromise: (error: Error) => void = () => {};
  const promise = new Promise<EventPageRead>((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });

  return { promise, reject: rejectPromise, resolve: resolvePromise };
}

function idsOf(events: readonly { id: string }[]): string[] {
  return events.map(({ id }) => id);
}

describe(useSpanningEvents, () => {
  beforeEach(() => {
    vi.mocked(findEventPage).mockReset();
  });

  it("reads every page of the events through a week, once for an unchanged query", async () => {
    vi.mocked(findEventPage)
      .mockResolvedValueOnce(answer("first", 2))
      .mockResolvedValueOnce(answer("second", 2));

    const { rerender, result } = renderHook(() =>
      useSpanningEvents({ ...QUERY }, MARCH),
    );

    expect(result.current.events).toStrictEqual([]);

    await waitFor(() => {
      expect(idsOf(result.current.events)).toStrictEqual(["first", "second"]);
    });
    rerender();

    expect(findEventPage).toHaveBeenCalledTimes(2);
    expect(findEventPage).toHaveBeenLastCalledWith(
      expect.objectContaining({ page: { flat: true, limit: 500, page: 2 } }),
    );
  });

  it("returns its result", () => {
    // A query that reads no groups reads no events either.
    const { result } = renderHook(() =>
      useSpanningEvents({ ...QUERY, disabled: true }, MARCH),
    );

    expect(result.current).toStrictEqual({
      error: null,
      events: [],
      retry: expect.any(Function),
    });
    expect(findEventPage).not.toHaveBeenCalled();
  });

  it("drops the answer to a month already left", async () => {
    const left = defer();

    vi.mocked(findEventPage)
      .mockReturnValueOnce(left.promise)
      .mockResolvedValueOnce(answer("april"));

    const { rerender, result } = renderHook(
      (anchor: Date) => useSpanningEvents(QUERY, anchor),
      { initialProps: MARCH },
    );

    rerender(APRIL);
    await waitFor(() => {
      expect(idsOf(result.current.events)).toStrictEqual(["april"]);
    });
    await act(async () => {
      left.resolve(answer("march"));
      await left.promise;
    });

    expect(idsOf(result.current.events)).toStrictEqual(["april"]);
  });

  it("drops the failure of a month already left", async () => {
    const left = defer();

    vi.mocked(findEventPage)
      .mockReturnValueOnce(left.promise)
      .mockResolvedValueOnce(answer("april"));

    const { rerender, result } = renderHook(
      (anchor: Date) => useSpanningEvents(QUERY, anchor),
      { initialProps: MARCH },
    );

    rerender(APRIL);
    await waitFor(() => {
      expect(idsOf(result.current.events)).toStrictEqual(["april"]);
    });
    await act(async () => {
      left.reject(new Error("late"));
      await Promise.allSettled([left.promise]);
    });

    expect(result.current.error).toBeNull();
  });

  it("gives the error of a failed read, and reads again on retry", async () => {
    vi.mocked(findEventPage)
      .mockRejectedValueOnce("blip")
      .mockResolvedValueOnce(answer("again"));

    const { result } = renderHook(() => useSpanningEvents(QUERY, MARCH));

    await waitFor(() => {
      expect(result.current.error?.message).toBe("blip");
    });
    act(() => {
      result.current.retry();
    });
    await waitFor(() => {
      expect(idsOf(result.current.events)).toStrictEqual(["again"]);
    });

    expect(result.current.error).toBeNull();
  });
});
