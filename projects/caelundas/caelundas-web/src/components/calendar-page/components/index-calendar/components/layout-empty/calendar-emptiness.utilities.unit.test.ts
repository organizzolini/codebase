import { beforeEach, describe, expect, it } from "vitest";

import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createBusyEvents } from "../../../../../../../testing/calendar/calendar-fixture";
import { emptyStore } from "../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";
import { TOP_LEVEL } from "../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";

import { describeLoad } from "./calendar-emptiness.utilities";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { GroupTree } from "../layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { QueryFilterNode } from "@codebase/presentation";

const SETTLE = {
  attributes: [],
  filter: null,
  visible: {
    end: new Date("2026-03-21T00:00:00.000Z"),
    start: new Date("2026-03-10T00:00:00.000Z"),
  },
};
const SIGN_FILTER: QueryFilterNode = {
  condition: { field: "sign", operator: "IS", values: ["sign-aries"] },
};
const PAGE = { count: 1, page: 1, size: 500 };
// Starts before the shown days and ends after them, so no edge of a day holds it.
const RUNS_THROUGH = {
  attributeIds: [],
  end: "2026-03-31T12:00:00.000Z",
  id: "event-runs-through",
  name: "Runs through",
  note: "",
  start: "2026-03-01T12:00:00.000Z",
  timezone: "America/New_York",
};
// Data on both sides of the shown days, and none in them.
const AROUND = ["2026-03-05T17:00:00.000Z", "2026-03-25T17:00:00.000Z"].map(
  (at) => ({ ...RUNS_THROUGH, end: at, id: at, start: at }),
);
const INSIDE: CalendarEventRecord = {
  attributes: [],
  color: null,
  durationMinutes: 0,
  end: new Date("2026-03-12T14:00:00.000Z"),
  id: "event-inside",
  name: "Inside",
  note: "",
  start: new Date("2026-03-12T14:00:00.000Z"),
  timezone: "UTC",
};

/** A tree whose top level holds as many groups as the total says. */
function createTree(total: number): GroupTree {
  const store = {
    ...emptyStore("tree"),
    levels: new Map([[TOP_LEVEL, { nodes: [], page: { ...PAGE, total } }]]),
  };

  return {
    query: { days: ["2026-03-10", "2026-03-20"] },
    store,
  };
}

const client = createTestQueryClient();

describe(describeLoad, () => {
  beforeEach(() => {
    client.clear();
  });

  it("names nothing for a tree whose top level holds groups, whatever the events", async () => {
    serveCalendarApi();

    await expect(
      describeLoad(
        client,
        { layout: "table" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          groups: Promise.resolve(createTree(2)),
        },
      ),
    ).resolves.toBeNull();
  });

  it("names a match when the tree's top level holds none and no filter is to blame", async () => {
    serveCalendarApi();

    await expect(
      describeLoad(
        client,
        { layout: "table" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [INSIDE] }),
          groups: Promise.resolve(createTree(0)),
        },
      ),
    ).resolves.toStrictEqual({ kind: "match" });
  });

  it("names the filter when a tree with no groups was emptied by one and the days hold events without it", async () => {
    serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 2),
    });

    await expect(
      describeLoad(
        client,
        { layout: "calendar-month" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          filter: SIGN_FILTER,
          groups: Promise.resolve(createTree(0)),
        },
      ),
    ).resolves.toStrictEqual({ kind: "filter" });
  });

  it("names a match when what clearing leaves holds no events either", async () => {
    serveCalendarApi({
      events: createBusyEvents("2026-03-12T14:00:00.000Z", 2),
    });

    await expect(
      describeLoad(
        client,
        { layout: "calendar-month" },
        {
          ...SETTLE,
          attributes: [
            {
              defaultFilter: { operator: "IS", values: ["body-saturn"] },
              isFilteringRequired: true,
              slug: "body",
            },
          ],
          events: Promise.resolve({ events: [] }),
          filter: SIGN_FILTER,
          groups: Promise.resolve(createTree(0)),
        },
      ),
    ).resolves.toStrictEqual({ kind: "match" });
  });

  it("explains empty events from the events themselves when no tree is read", async () => {
    serveCalendarApi({ events: AROUND });

    await expect(
      describeLoad(
        client,
        { layout: "calendar-week" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          groups: Promise.resolve(null),
        },
      ),
    ).resolves.toStrictEqual({ kind: "match" });
    await expect(
      describeLoad(
        client,
        { layout: "calendar-week" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [INSIDE] }),
          groups: Promise.resolve(null),
        },
      ),
    ).resolves.toBeNull();
  });

  it("names nothing for a metric layout without a tree, which loads no events to explain", async () => {
    serveCalendarApi();

    await expect(
      describeLoad(
        client,
        { layout: "charts" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          groups: Promise.resolve(null),
        },
      ),
    ).resolves.toBeNull();
  });

  it("names nothing for a week whose only events run through its days, which its groups or overlap-read events show", async () => {
    serveCalendarApi({ events: [RUNS_THROUGH] });

    await expect(
      describeLoad(
        client,
        { layout: "calendar-week" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          groups: Promise.resolve(null),
        },
      ),
    ).resolves.toBeNull();
  });

  it("names nothing for an ungrouped day whose only event runs through it, read with no filter", async () => {
    serveCalendarApi({ events: [RUNS_THROUGH] });

    await expect(
      describeLoad(
        client,
        { layout: "calendar-day" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          filter: null,
          groups: Promise.resolve(null),
        },
      ),
    ).resolves.toBeNull();
  });

  it("names a match for a day with no event of any kind, not even one running through it", async () => {
    serveCalendarApi({ events: AROUND });

    await expect(
      describeLoad(
        client,
        { layout: "calendar-day" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          groups: Promise.resolve(null),
        },
      ),
    ).resolves.toStrictEqual({ kind: "match" });
  });

  it("reads the span of the data only when nothing is shown", async () => {
    const api = serveCalendarApi();
    const load = {
      ...SETTLE,
      events: Promise.resolve({ events: [] }),
    };

    await describeLoad(
      client,
      { layout: "table" },
      { ...load, groups: Promise.resolve(createTree(2)) },
    );

    expect(api.requests.calendarEvents).toStrictEqual([]);

    await describeLoad(
      client,
      { layout: "table" },
      { ...load, groups: Promise.resolve(createTree(0)) },
    );

    expect(api.requests.calendarEvents).toStrictEqual([
      {
        pagination: { page: 1, size: 1 },
        selection: ["events", "first-start", "last-start"],
      },
    ]);
  });

  it("names the database when it holds nothing", async () => {
    serveCalendarApi({ events: [] });

    await expect(
      describeLoad(
        client,
        { layout: "table" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          groups: Promise.resolve(createTree(0)),
        },
      ),
    ).resolves.toStrictEqual({ kind: "database" });
  });

  it.each([
    ["before", "2026-03-25T17:00:00.000Z"],
    ["after", "2026-03-05T17:00:00.000Z"],
  ])("offers the nearest day of data for days %s all of it", async (_, at) => {
    serveCalendarApi({
      events: [{ ...RUNS_THROUGH, end: at, start: at }],
    });

    await expect(
      describeLoad(
        client,
        { layout: "table" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          groups: Promise.resolve(createTree(0)),
        },
      ),
    ).resolves.toStrictEqual({
      dataset: {
        count: 1,
        end: new Date(at),
        start: new Date(at),
        timezone: "America/New_York",
      },
      jumpTo: new Date(at),
      kind: "range",
    });
  });

  it("rejects when the events or the groups could not be read", async () => {
    serveCalendarApi();

    await expect(
      describeLoad(
        client,
        { layout: "table" },
        {
          ...SETTLE,
          events: Promise.reject(new Error("The events are down")),
          groups: Promise.resolve(null),
        },
      ),
    ).rejects.toThrow("The events are down");
    await expect(
      describeLoad(
        client,
        { layout: "table" },
        {
          ...SETTLE,
          events: Promise.resolve({ events: [] }),
          groups: Promise.reject(new Error("The groups are down")),
        },
      ),
    ).rejects.toThrow("The groups are down");
  });
});
