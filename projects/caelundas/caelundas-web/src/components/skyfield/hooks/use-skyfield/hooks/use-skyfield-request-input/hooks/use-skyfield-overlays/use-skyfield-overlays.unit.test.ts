import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createQueryWrapper,
  createTestQueryClient,
} from "../../../../../../../../../testing/api/query-client";
import { createSkyfieldOptions } from "../../../../../../../../../testing/browser/skyfield-scene";
import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  SKY_ATTRIBUTES,
  SKY_EVENTS,
} from "../../../../../../../../../testing/calendar/calendar-api/calendar-sky";
import { filterRule } from "../../../../../../../../../testing/event-filters";
import { PAGE_KEY } from "../../../../../../../calendar-page/calendar-page-query.constants";

import { useSkyfieldOverlays } from "./use-skyfield-overlays";
import { HORIZON_FIELDS } from "./use-skyfield-overlays.constants";

/** The sky's events, with every dataset's horizon fields. */
const SERVED = {
  attributes: [
    ...SKY_ATTRIBUTES,
    ...HORIZON_FIELDS.map((id) => ({ id, name: id, parentId: null })),
  ],
  events: SKY_EVENTS,
};

const OPTIONS = createSkyfieldOptions({
  days: ["2026-03-01", "2026-03-31"],
  filter: [filterRule("kind", "IS", ["kind-aspect"])],
  interactive: false,
  skyDate: "2026-03-04",
});

describe(useSkyfieldOverlays, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useSkyfieldOverlays(OPTIONS), {
      wrapper: createQueryWrapper(),
    });

    expect(result.current).toStrictEqual({
      bodySlugs: [],
      events: [],
      isUnread: false,
    });
  });

  it("reads the events about the sky's midnight and the days' bodies once the page has loaded", async () => {
    const api = serveCalendarApi(SERVED);
    const client = createTestQueryClient();
    const { result } = renderHook(() => useSkyfieldOverlays(OPTIONS), {
      wrapper: createQueryWrapper(client),
    });

    expect(api.requests.calendarEvents).toHaveLength(0);

    let finish: (page: string) => void = () => {};
    const read = client.query({
      queryFn: async () =>
        new Promise<string>((resolve) => {
          finish = resolve;
        }),
      queryKey: [PAGE_KEY, "month"],
    });

    await waitFor(() => {
      expect(client.isFetching()).toBe(1);
    });

    finish("a page");
    await read;

    await waitFor(() => {
      expect(result.current.bodySlugs).toStrictEqual(["venus", "mars"]);
    });

    expect(result.current.events).toMatchObject([
      { id: "event-mars-trine-venus" },
    ]);
  });

  it("drops the last filter's bodies at once, and keeps them for another day", async () => {
    serveCalendarApi(SERVED);

    const client = createTestQueryClient();
    let options = OPTIONS;

    client.setQueryData([PAGE_KEY, "month"], "a page");

    const { rerender, result } = renderHook(
      () => useSkyfieldOverlays(options),
      {
        wrapper: createQueryWrapper(client),
      },
    );

    await waitFor(() => {
      expect(result.current.bodySlugs).toHaveLength(2);
    });

    options = { ...OPTIONS, days: ["2026-03-04", "2026-03-31"] };
    rerender();

    expect(result.current.bodySlugs).toHaveLength(2);

    options = { ...OPTIONS, filter: undefined };
    rerender();

    expect(result.current).toMatchObject({ bodySlugs: [], isUnread: true });
  });

  it("reads the bodies of a database with no horizon events", async () => {
    serveCalendarApi({ attributes: SKY_ATTRIBUTES, events: SKY_EVENTS });

    const client = createTestQueryClient();

    client.setQueryData([PAGE_KEY, "month"], "a page");

    const { result } = renderHook(() => useSkyfieldOverlays(OPTIONS), {
      wrapper: createQueryWrapper(client),
    });

    await waitFor(() => {
      expect(result.current).toMatchObject({
        bodySlugs: ["venus", "mars"],
        isUnread: false,
      });
    });
  });

  it.each([{ interactive: true }, { off: true }])(
    "reads nothing for %o",
    async (options) => {
      const api = serveCalendarApi();
      const client = createTestQueryClient();

      client.setQueryData([PAGE_KEY, "month"], "a page");
      renderHook(() => useSkyfieldOverlays({ ...OPTIONS, ...options }), {
        wrapper: createQueryWrapper(client),
      });
      await act(async () => {
        await Promise.resolve();
      });

      expect(api.requests.calendarEvents).toHaveLength(0);
    },
  );
});
