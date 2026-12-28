import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createTestQueryClient } from "../../../../../testing/api/query-client";
import { setViewportWidth } from "../../../../../testing/browser/viewport";
import {
  isCalendarEventsCountCall,
  isCalendarEventsDatasetCall,
  isCalendarEventsEventPageCall,
  isCalendarEventsGroupCall,
  isCalendarEventsTotalsCall,
  readCalendarEventsDays,
  readCalendarEventsMetrics,
  readCalendarEventsOpenKeys,
  serveCalendarApi,
} from "../../../../../testing/calendar/calendar-api/calendar-api";
import {
  createBusyEvents,
  FIXTURE_ATTRIBUTES,
} from "../../../../../testing/calendar/calendar-fixture";
import {
  dateRule,
  filterRule,
  monthRule,
} from "../../../../../testing/event-filters";
import { useAttributeIndex } from "../../../layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index";
import { useEventGroupKeys } from "../../../layouts/components/layout-calendar/hooks/use-layout-calendar-groups/hooks/use-event-group-keys/use-event-group-keys";
import { createEventGroupFields } from "../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";
import { LAYOUT_NAMES } from "../../../query-bar/hooks/use-layout-parameters/layout-names.constants";
import { useLinkError } from "../layout-error/hooks/use-link-error/use-link-error";

import { loadCalendar } from "./calendar-loader.utilities";
import { findMissing } from "./components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";
import {
  getLayoutDays,
  parseCalendarDate,
  toDays,
} from "./hooks/use-calendar-days/calendar-days.utilities";

import type { FixtureEvent } from "../../../../../testing/calendar/calendar-fixture";

const { createAttributeIndex } = renderHook(() => useAttributeIndex()).result
  .current;
const { readGroupKeys } = renderHook(() => useEventGroupKeys()).result.current;

const RETROGRADE_FILTER = [
  filterRule("direction", "IS", ["direction-retrograde"]),
];
// A week, whose hour grid reads its events flat; a grouped month reads none.
const MARCH = {
  filtering: { rules: [dateRule("2026-03-15")] },
  layout: "calendar-week",
} as const;

// Events that run through whole weeks of March, so the month's bars read them page after page.
const WEEK_LONG_EVENTS: FixtureEvent[] = createBusyEvents(
  "2026-03-01T12:00:00.000Z",
  1100,
).map((event) => ({ ...event, end: "2026-03-30T12:00:00.000Z" }));
// A week reads its events flat, beside its groups.
const MARCH_WEEK = {
  filtering: { rules: [dateRule("2026-03-15")] },
  layout: "calendar-week",
} as const;

/**
 * Returns every `calendarEvents` call from `api.requests.calendarEvents` other
 * than the unfiltered `describeDataset()` span probe.
 */
function layoutCalendarCalls(
  api: ReturnType<typeof serveCalendarApi>,
): ReturnType<typeof serveCalendarApi>["requests"]["calendarEvents"] {
  return api.requests.calendarEvents.filter(
    (call) => !isCalendarEventsDatasetCall(call),
  );
}

const client = createTestQueryClient();

/** What the page says of a refused link. */
const describeRefusal = (refused: unknown): string | undefined =>
  renderHook(() => useLinkError(refused)).result.current.fault;

describe(loadCalendar, () => {
  beforeEach(() => {
    client.clear();
  });

  it.each(LAYOUT_NAMES)(
    "sorts by a hyphenated attribute on %s",
    async (layout) => {
      const api = serveCalendarApi();

      await loadCalendar(client, {
        ...MARCH,
        layout,
        sorting: { levels: [{ field: "event-subtype", order: "ASCENDING" }] },
      });

      const calls = layoutCalendarCalls(api);

      expect(calls.flatMap(({ sorting }) => sorting ?? [])).toContainEqual({
        field: "event-subtype",
        order: "ASCENDING",
      });
      // And measures no metric of that name.
      expect(
        calls.flatMap((call) => readCalendarEventsMetrics(call.selection)),
      ).not.toContain("event-subtype");
    },
  );

  it.each(["calendar-month", "table", "timeline"] as const)(
    "refuses a link sorting by a metric on %s",
    async (layout) => {
      serveCalendarApi();

      const refused = await loadCalendar(client, {
        ...MARCH,
        layout,
        sorting: { levels: [{ field: "unique-names", order: "ASCENDING" }] },
      }).catch((error: unknown) => error);

      expect(describeRefusal(refused)).toBe(
        "sorting: This layout cannot sort by a metric.",
      );
    },
  );

  it.each(["charts", "table", "totals", "timeline", "calendar-week"] as const)(
    "refuses a link naming a column, attribute or metric there is none of on %s",
    async (layout) => {
      serveCalendarApi();

      for (const name of ["made-up", "nope"]) {
        const refused = await loadCalendar(client, {
          ...MARCH,
          layout,
          selecting: { attributes: ["name", name] },
        }).catch((error: unknown) => error);

        expect(describeRefusal(refused)).toBe(
          `selecting: No column, attribute or metric is named "${name}".`,
        );
      }
    },
  );

  it("takes every column, attribute and metric a link names, whatever the layout", async () => {
    serveCalendarApi();

    await expect(
      loadCalendar(client, {
        ...MARCH,
        layout: "table",
        selecting: {
          attributes: ["name", "duration", "body"],
          metrics: ["events", "total-duration"],
        },
      }),
    ).resolves.toBeDefined();
  });

  it("reads unfiltered events when the link names no filter", async () => {
    serveCalendarApi();

    const data = await loadCalendar(client, MARCH);

    expect(data.filter).toStrictEqual([]);
    expect(data.events.length).toBeGreaterThan(1);
  });

  it("scopes skyfield facet counts to the visible date range instead of querying all events", async () => {
    const api = serveCalendarApi();

    await loadCalendar(client, {
      filtering: { rules: [monthRule("2026-03-15")] },
      layout: "skyfield",
    });

    expect(api.requests.attributes).toHaveLength(1);
    expect(api.requests.attributes[0]?.filtering).toStrictEqual([
      {
        field: "date",
        operator: "BETWEEN",
        values: ["2026-03-01", "2026-03-31"],
      },
    ]);
  });

  it("reads the events' instants as dates and the dataset's span", async () => {
    const api = serveCalendarApi();

    const data = await loadCalendar(client, {
      ...MARCH,
    });

    expect(
      api.requests.calendarEvents.some((call) =>
        isCalendarEventsDatasetCall(call),
      ),
    ).toBe(true);
    expect(data.events[0]?.start).toBeInstanceOf(Date);
    expect(data.dataset).toStrictEqual({
      count: 6,
      end: new Date("2026-06-21T08:24:00.000Z"),
      start: new Date("2026-02-26T06:48:00.000Z"),
      timezone: "America/New_York",
    });
  });

  it("reports no dataset for an API that holds no events", async () => {
    serveCalendarApi({ events: [] });

    const data = await loadCalendar(client, {
      ...MARCH,
    });

    expect(data.dataset).toBeNull();
    expect(data.emptiness).toStrictEqual({ kind: "database" });
  });

  it("counts each attribute's events only in the days the view shows", async () => {
    const api = serveCalendarApi();
    const countOf = (data: Awaited<ReturnType<typeof loadCalendar>>): number =>
      data.facets
        .flatMap((facet) => facet.values)
        .find((value) => value.id === "simple-aspect-conjunct")?.count ?? -1;
    // Mars conjunct Venus is on 4 March, so a day on either side of it holds
    // it and a week in April does not.
    const march = await loadCalendar(client, {
      filtering: { rules: [dateRule("2026-03-04")] },
      layout: "calendar-day",
    });
    const april = await loadCalendar(client, {
      filtering: { rules: [dateRule("2026-04-20")] },
      layout: "calendar-week",
    });

    expect(countOf(march)).toBe(1);
    expect(countOf(april)).toBe(0);
    expect(api.requests.attributes).toHaveLength(2);
  });

  it("reads the counts again for each window, once", async () => {
    const api = serveCalendarApi();

    await loadCalendar(client, {
      filtering: { rules: [dateRule("2026-03-04")] },
      layout: "calendar-day",
    });
    await loadCalendar(client, {
      filtering: { rules: [dateRule("2026-03-04")] },
      layout: "calendar-day",
    });
    await loadCalendar(client, {
      filtering: { rules: [dateRule("2026-03-05")] },
      layout: "calendar-day",
    });

    expect(api.requests.attributes).toHaveLength(2);
  });

  it("forgets a read that failed, so a retry asks the API again", async () => {
    const api = serveCalendarApi();

    api.fail("The API answered 500");

    await expect(loadCalendar(client, MARCH)).rejects.toThrow(
      "The API answered 500",
    );

    // The reads still running settle first, or the retry would join them.
    await vi.waitFor(() => {
      expect(client.isFetching()).toBe(0);
    });

    api.recover();

    await expect(loadCalendar(client, MARCH)).resolves.toMatchObject({
      dataset: { count: 6 },
    });
  });

  it("resolves the link's grouping on a view that reads events, which colors them", async () => {
    const api = serveCalendarApi();
    const data = await loadCalendar(client, {
      ...MARCH,
      filtering: { rules: [dateRule("2026-03-04")] },
      grouping: { levels: ["body"] },
    });
    const conjunction = data.events.find(
      (event) => event.id === "event-mars-conjunct-venus",
    );

    expect(data.grouping).toStrictEqual({ levels: ["body"] });
    expect(
      api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
    ).toHaveLength(1);
    expect(
      conjunction === undefined
        ? []
        : readGroupKeys(
            conjunction,
            "body",
            createAttributeIndex(createEventGroupFields(data.facets)),
          ),
    ).toStrictEqual(["body-venus", "body-mars"]);
  });

  describe("the sort", () => {
    const SORTED = {
      ...MARCH,
      grouping: { levels: ["body"] },
      sorting: { levels: [{ field: "name", order: "DESCENDING" }] },
    } as const;
    const LEVELS = [{ field: "name", order: "DESCENDING" }];

    it("reads no events and no group order for a timeline that is grouped, as its groups are read one level at a time by the timeline", async () => {
      const api = serveCalendarApi({});
      const data = await loadCalendar(client, {
        ...SORTED,
        layout: "timeline",
      });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(0);
      expect(data.events).toStrictEqual([]);
      expect(data.emptiness).toBeNull();
      expect(data.groups?.query.days).toStrictEqual(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      );
    });

    it("sends the link's sort with an ungrouped timeline's events, with no group order", async () => {
      const api = serveCalendarApi({ attributes: [] });
      const data = await loadCalendar(client, {
        ...SORTED,
        grouping: undefined,
        layout: "timeline",
      });

      expect(layoutCalendarCalls(api)[0]?.sorting).toStrictEqual(LEVELS);
      expect(data.groups).toBeNull();
    });

    it("sends the link's sort with the table's page, which lists the events itself, with no group order", async () => {
      const api = serveCalendarApi({
        attributes: [],
      });
      await loadCalendar(client, {
        ...SORTED,
        filtering: { rules: [monthRule("2026-03-15")] },
        grouping: undefined,
        layout: "table",
      });

      expect(layoutCalendarCalls(api)[0]?.sorting).toStrictEqual(LEVELS);
    });

    it("reads the table's page over the whole month of its date", async () => {
      const api = serveCalendarApi({ attributes: [] });

      await loadCalendar(client, {
        ...SORTED,
        filtering: { rules: [monthRule("2026-03-15")] },
        grouping: undefined,
        layout: "table",
      });

      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
    });

    it.each(["calendar-week", "calendar-day"] as const)(
      "sends the link's sort with the %s's events and asks for no order of its groups, which its all-day row reads a level at a time",
      async (layout) => {
        const api = serveCalendarApi({});
        await loadCalendar(client, { ...SORTED, layout });

        expect(layoutCalendarCalls(api)[0]?.sorting).toStrictEqual(LEVELS);
      },
    );

    it("reads no events for a month that is grouped, only its groups, sorted as the link sorts, with its days' and spans' counts", async () => {
      const api = serveCalendarApi({});
      const data = await loadCalendar(client, {
        ...SORTED,
        layout: "calendar-month",
      });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(0);
      expect(
        api.requests.calendarEvents.find(isCalendarEventsGroupCall)?.sorting,
      ).toStrictEqual(LEVELS);
      expect(data.events).toStrictEqual([]);
      expect(data.emptiness).toBeNull();
      expect(data.groups?.query.extras).toHaveProperty("periods.by", "day");
      expect(data.groups?.query.extras?.spans).not.toHaveLength(0);
    });

    it("reads no events when the link names no layout, which opens on the grouped month", async () => {
      const api = serveCalendarApi({});
      const data = await loadCalendar(client, {
        ...SORTED,
        layout: undefined,
      });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(0);
      expect(data.events).toStrictEqual([]);
      expect(data.groups?.query.extras).toHaveProperty("periods.by", "day");
    });

    it.each(["charts", "totals"] as const)(
      "reads no events and no group order for %s that are grouped, as their groups are read one level at a time",
      async (layout) => {
        const api = serveCalendarApi({});
        const data = await loadCalendar(client, { ...SORTED, layout });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(0);
        expect(data.events).toStrictEqual([]);
        expect(data.emptiness).toBeNull();
        expect(data.groups?.query.extras).toMatchObject({
          metrics: expect.arrayContaining(["events"]),
        });
      },
    );

    it.each(["charts", "totals"] as const)(
      "reads no events and no tree for %s without a grouping",
      async (layout) => {
        const api = serveCalendarApi({ attributes: [] });
        const data = await loadCalendar(client, { ...MARCH, layout });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(0);
        expect(data.events).toStrictEqual([]);
        expect(data.groups).toBeNull();
      },
    );

    it("reads a month without a grouping as before: its events, and no tree", async () => {
      const api = serveCalendarApi({ attributes: [] });
      const data = await loadCalendar(client, {
        ...MARCH,
        layout: "calendar-month",
      });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall)
          .length,
      ).toBeGreaterThan(0);
      expect(data.events.length).toBeGreaterThan(0);
      expect(data.groups).toBeNull();
    });

    it.each([
      undefined,
      "charts",
      "calendar-day",
      "calendar-month",
      "table",
      "timeline",
      "totals",
      "calendar-week",
    ] as const)(
      "loads a grouped %s with no request the mock API lacks a handler for",
      async (layout) => {
        // The mock API fails a request it has no handler for, as a whole-tree read now is, so the load resolving proves none was sent.
        serveCalendarApi();

        await expect(
          loadCalendar(client, { ...SORTED, layout }),
        ).resolves.toMatchObject({
          grouping: SORTED.grouping,
        });
      },
    );

    it("asks for no order when the link holds no sort", async () => {
      const api = serveCalendarApi({ attributes: [] });
      await loadCalendar(client, {
        ...SORTED,
        grouping: undefined,
        layout: "table",
        sorting: undefined,
      });

      expect(api.requests.calendarEvents[0]?.sorting).toBeUndefined();
    });

    it("asks for no order when the sort is by a metric alone, which the client orders", async () => {
      const api = serveCalendarApi();

      await loadCalendar(client, {
        ...SORTED,
        layout: "totals",
        sorting: { levels: [{ field: "events", order: "ASCENDING" }] },
      });

      expect(
        api.requests.calendarEvents.flatMap(({ sorting }) => sorting ?? []),
      ).toStrictEqual([]);
    });

    it("asks for no order when the sort has no levels", async () => {
      const api = serveCalendarApi();

      await loadCalendar(client, {
        ...SORTED,
        layout: "calendar-week",
        sorting: { levels: [] },
      });

      expect(api.requests.calendarEvents[0]?.sorting).toBeUndefined();
    });
  });

  describe("the month's bars", () => {
    const GROUPED_MONTH = {
      filtering: { rules: [dateRule("2026-03-10")] },
      grouping: { levels: ["body"] },
      layout: "calendar-month",
    } as const;
    // Sunday the 8th to Saturday the 14th, which it runs through whole.
    const WHOLE_WEEK: FixtureEvent = {
      attributeIds: ["body-mars"],
      end: "2026-03-15T16:00:00.000Z",
      id: "event-whole-week",
      name: "Whole Week",
      note: "Runs through every day of a week",
      start: "2026-03-07T16:00:00.000Z",
      timezone: "America/New_York",
    };
    // Through March from outside it on both sides.
    const ACROSS: FixtureEvent = {
      ...WHOLE_WEEK,
      end: "2026-04-10T16:00:00.000Z",
      id: "event-across",
      name: "Across",
      start: "2026-02-10T16:00:00.000Z",
    };

    it("counts the events through the grid and its weeks, and reads none", async () => {
      const api = serveCalendarApi({ events: [WHOLE_WEEK, ACROSS] });
      const data = await loadCalendar(client, GROUPED_MONTH);

      // The grid, March 1 to April 4, then its five weeks.
      expect(
        data.groups?.store.levels.get("")?.nodes.map((node) => node.spanCounts),
      ).toStrictEqual([[1, 1, 2, 1, 1, 1]]);
      expect(data.events).toStrictEqual([]);
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(0);
    });

    it("reads the events of a group open only in a week's bar", async () => {
      const api = serveCalendarApi({ events: [WHOLE_WEEK, ACROSS] });
      const data = await loadCalendar(client, {
        ...GROUPED_MONTH,
        open: ["w2026-03-08/0:body-mars"],
      });

      expect(
        data.groups?.store.events
          .get("/0:body-mars")
          ?.events.map((event) => event.id),
      ).toStrictEqual(["event-across", "event-whole-week"]);
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
    });
  });

  describe("the selection", () => {
    it("asks the table for the columns and attributes it shows, and no group order is asked for", async () => {
      const api = serveCalendarApi();

      await loadCalendar(client, {
        ...MARCH,
        display: [],
        filtering: { rules: [] },
        grouping: { levels: ["body"] },
        layout: "table",
        open: ["/0:body-venus"],
        selecting: { attributes: ["name", "duration", "body"] },
        sorting: { levels: [{ field: "name", order: "ASCENDING" }] },
      });

      const leafCall = api.requests.calendarEvents.find(
        isCalendarEventsEventPageCall,
      );

      expect(leafCall?.selection).toStrictEqual(["name", "duration", "body"]);
    });

    it("selects the default columns and no attribute on a table whose link names none", async () => {
      const api = serveCalendarApi({ attributes: [] });

      await loadCalendar(client, {
        ...MARCH,
        display: [],
        layout: "table",
      });

      expect(layoutCalendarCalls(api)[0]?.selection).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
    });

    it("reads no events for a table that is grouped, as its groups are read one level at a time by the table", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, { ...MARCH, layout: "table" });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(0);
      expect(data.events).toStrictEqual([]);
      expect(data.page).toBeNull();
      expect(data.emptiness).toBeNull();
      expect(data.groups?.query.extras).toMatchObject({
        columns: ["group", "name", "start", "end"],
      });
    });

    it("drops the attributes no column shows once colors are off when grouped", async () => {
      serveCalendarApi();

      const data = await loadCalendar(client, {
        ...MARCH,
        display: [],
        filtering: { rules: [monthRule("2026-03-15")] },
        grouping: { levels: ["body"] },
        layout: "table",
        open: ["/0:body-venus"],
        selecting: { attributes: ["name", "body"] },
      });
      const events =
        data.groups?.store.events.get("/0:body-venus")?.events ?? [];

      expect(events.length).toBeGreaterThan(0);
      expect(
        events.every(
          (event) =>
            event.attributes.length > 0 &&
            event.attributes.every((attribute) =>
              attribute.path.startsWith("body_"),
            ),
        ),
      ).toBe(true);
    });

    it("keeps attributes when an ungrouped table has zero attribute columns, because SelectionItemInput omits attributes for colors", async () => {
      // Without a default grouping the table lists its events flat.
      const api = serveCalendarApi({
        attributes: FIXTURE_ATTRIBUTES.map((attribute) => ({
          ...attribute,
          hiddenFrom: ["default"],
        })),
      });

      const data = await loadCalendar(client, {
        ...MARCH,
        display: [],
        layout: "table",
      });

      // SelectionItemInput cannot distinguish attributes: undefined (colors on) from attributes: []
      // (zero attribute columns), so CalendarEventsInputService.toSelection and shapeEvent both leave attributes unconstrained.
      expect(data.groups).toBeNull();
      expect(data.events.length).toBeGreaterThan(0);
      expect(layoutCalendarCalls(api)[0]?.selection).toStrictEqual([
        "name",
        "start",
        "end",
      ]);
      expect(data.events.some((event) => event.attributes.length > 0)).toBe(
        true,
      );
    });

    it("selects nothing on a layout that is not the table, so every event comes whole", async () => {
      const api = serveCalendarApi();

      await loadCalendar(client, {
        ...MARCH,
        selecting: { attributes: ["name"] },
      });

      expect(
        api.requests.calendarEvents.find(isCalendarEventsEventPageCall)
          ?.selection,
      ).toBeUndefined();
    });
  });

  it("falls back to Event Subtype when the link's grouping is empty", async () => {
    serveCalendarApi();

    const fallback = await loadCalendar(client, MARCH);
    const none = await loadCalendar(client, {
      ...MARCH,
      grouping: { levels: [] },
    });

    expect(fallback.grouping).toStrictEqual({ levels: ["event-subtype"] });
    expect(none.grouping).toStrictEqual(fallback.grouping);
  });

  it("resolves the default grouping on every view, and reads the week's events flat", async () => {
    const api = serveCalendarApi();
    const timeline = await loadCalendar(client, {
      filtering: { rules: [dateRule("2026-03-15")] },
      layout: "timeline",
    });
    const week = await loadCalendar(client, MARCH);

    expect(week.grouping).toStrictEqual(timeline.grouping);
    expect(week.grouping).toStrictEqual({ levels: ["event-subtype"] });
    // The timeline reads its groups itself, so the week's is the one flat events read.
    expect(
      api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
    ).toHaveLength(1);
  });

  describe("the page", () => {
    it("reads the table's first page of a hundred rows when the link names none", async () => {
      const api = serveCalendarApi({ attributes: [] });
      const data = await loadCalendar(client, { ...MARCH, layout: "table" });

      expect(layoutCalendarCalls(api)[0]?.pagination).toStrictEqual({
        page: 1,
        size: 100,
      });
      expect(data.page).toMatchObject({ count: 1, page: 1, size: 100 });
      expect(data.page?.total).toBe(data.events.length);
    });

    it("reads the page and limit the link names, and answers where the page sits", async () => {
      const api = serveCalendarApi({ attributes: [] });
      const data = await loadCalendar(client, {
        ...MARCH,
        filtering: { rules: [monthRule("2026-03-15")] },
        layout: "table",
        pagination: { page: 2, size: 1 },
      });

      expect(layoutCalendarCalls(api)[0]?.pagination).toStrictEqual({
        page: 2,
        size: 1,
      });
      expect(data.events).toHaveLength(1);
      expect(data.page).toMatchObject({ page: 2, size: 1 });
    });

    it("reads the table's days as the data's zone midnights, so an evening is on its own day", async () => {
      const zone = "America/New_York";
      const event = (id: string, start: string): FixtureEvent => ({
        attributeIds: ["body-mars"],
        end: start,
        id,
        name: id,
        note: "",
        start,
        timezone: zone,
      });
      const api = serveCalendarApi({
        attributes: [],
        events: [
          // 22:00 on 3 March and on 4 March, New York time.
          event("evening-before", "2026-03-04T03:00:00.000Z"),
          event("evening", "2026-03-05T03:00:00.000Z"),
        ],
      });
      const data = await loadCalendar(client, {
        filtering: { rules: [dateRule("2026-03-04", "2026-03-04")] },
        layout: "table",
      });

      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(["2026-03-04", "2026-03-04"]);
      expect(data.events.map((one) => one.id)).toStrictEqual(["evening"]);
      expect(data.page?.total).toBe(data.events.length);
    });

    it("reads every other layout's events a flat page at a time, with no page for the strip", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, {
        ...MARCH,
        pagination: { page: 2, size: 100 },
      });

      expect(layoutCalendarCalls(api)[0]?.pagination).toStrictEqual({
        page: 1,
        size: 500,
      });
      expect(data.page).toBeNull();
    });

    describe("the pages of a flat list", () => {
      const MARCH_12 = "2026-03-12T14:00:00.000Z";
      const BUSY = {
        ...MARCH,
        filtering: { rules: [dateRule("2026-03-12")] },
      } as const;

      it("reads every page of a flat week in turn, never past the last, and resolves with the events of all of them", async () => {
        const api = serveCalendarApi({
          events: createBusyEvents(MARCH_12, 1001),
        });
        const data = await loadCalendar(client, BUSY);

        expect(data.events).toHaveLength(1001);
        expect(
          api.requests.calendarEvents
            .filter(isCalendarEventsEventPageCall)
            .map((request) => request.pagination),
        ).toStrictEqual([
          { page: 1, size: 500 },
          { page: 2, size: 500 },
          { page: 3, size: 500 },
        ]);
      });

      it("reads no events on a metric layout, whatever it holds", async () => {
        const api = serveCalendarApi({
          attributes: [],
          events: createBusyEvents("2026-03-11T01:00:00.000Z", 1100),
        });

        await loadCalendar(client, {
          ...BUSY,
          filtering: { rules: [dateRule("2026-03-12")] },
          layout: "charts",
        });

        expect(
          api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
        ).toHaveLength(0);
      });

      it("draws no empty notice on a metric layout with no groups, which reads no events", async () => {
        const { visible } = getLayoutDays(
          "charts",
          new Date("2026-03-01T00:00:00.000Z"),
        );
        const hour = 3_600_000;

        serveCalendarApi({
          attributes: [],
          events: [
            ...createBusyEvents(
              new Date(visible.start.getTime() - 20 * hour).toISOString(),
              600,
            ),
            ...createBusyEvents(
              new Date(visible.start.getTime() + hour).toISOString(),
              1,
            ).map((one) => ({ ...one, id: "visible" })),
          ],
        });

        const data = await loadCalendar(client, { ...BUSY, layout: "charts" });

        expect(data.emptiness).toBeNull();
      });

      it("names the filter when no page holds an event in the days the filter lets through, though an unfiltered one is there", async () => {
        serveCalendarApi({
          events: [
            ...createBusyEvents("2026-03-11T04:00:00.000Z", 1000).map(
              (one) => ({
                ...one,
                attributeIds: ["body-venus"],
              }),
            ),
            ...createBusyEvents("2026-03-12T12:00:00.000Z", 1).map((one) => ({
              ...one,
              id: "visible",
            })),
          ],
        });

        const data = await loadCalendar(client, {
          ...BUSY,
          filtering: {
            rules: [
              filterRule("body", "IS", ["body-venus"]),
              dateRule("2026-03-12"),
            ],
          },
          layout: "calendar-day",
        });

        expect(data.emptiness).toStrictEqual({ kind: "filter" });
      });
    });

    it("reads the table's page and days for a link with no layout at a phone's width and no attribute roots", async () => {
      const api = serveCalendarApi({ attributes: [] });
      setViewportWidth(375);

      const data = await loadCalendar(client, {
        filtering: { rules: [monthRule("2026-03-15")] },
      });

      expect(layoutCalendarCalls(api)[0]?.pagination).toStrictEqual({
        page: 1,
        size: 100,
      });
      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(data.page).toMatchObject({ page: 1, size: 100 });
    });
  });

  describe("the empty notice", () => {
    const DAY = {
      filtering: { rules: [dateRule("2026-03-12")] },
      layout: "calendar-day",
    } as const;
    const VENUS = [filterRule("body", "IS", ["body-venus"])];

    it("probes the unfiltered events with a one-row page over the shown days alone", async () => {
      const api = serveCalendarApi({
        events: createBusyEvents("2026-03-12T14:00:00.000Z", 3),
      });
      const data = await loadCalendar(client, {
        ...DAY,
        filtering: { rules: [...VENUS, ...DAY.filtering.rules] },
      });
      const { visible } = getLayoutDays(
        "calendar-day",
        parseCalendarDate("2026-03-12", new Date()),
      );
      const probe = api.requests.calendarEvents.findLast(
        isCalendarEventsEventPageCall,
      );

      expect(data.emptiness).toStrictEqual({ kind: "filter" });
      expect(probe?.pagination).toStrictEqual({ page: 1, size: 1 });
      expect(probe?.filtering).toHaveLength(1);
      expect(readCalendarEventsDays(probe?.filtering)).toStrictEqual([
        visible.start.toISOString().slice(0, 10),
        new Date(visible.end.getTime() - 1).toISOString().slice(0, 10),
      ]);
    });

    it("names no match when no event of any kind is in the shown days", async () => {
      serveCalendarApi({
        events: [
          ...createBusyEvents("2026-03-01T14:00:00.000Z", 1),
          ...createBusyEvents("2026-03-20T14:00:00.000Z", 1).map((one) => ({
            ...one,
            id: "later",
          })),
        ],
      });

      const data = await loadCalendar(client, {
        ...DAY,
        filtering: { rules: [...VENUS, ...DAY.filtering.rules] },
      });

      expect(data.emptiness).toStrictEqual({ kind: "match" });
    });

    it("sends the day outside the data to its nearest covered day", async () => {
      serveCalendarApi({
        events: createBusyEvents("2026-03-12T14:00:00.000Z", 3),
      });

      const data = await loadCalendar(client, {
        ...DAY,
        filtering: { rules: [dateRule("2026-06-12")] },
      });

      expect(data.emptiness).toMatchObject({ kind: "range" });
    });
  });

  it("reads the days the view shows around the day, a day wider either side", async () => {
    const api = serveCalendarApi({ attributes: [] });
    await loadCalendar(client, {
      filtering: { rules: [dateRule("2026-03-15", "2026-03-24")] },
      layout: "table",
    });

    expect(
      readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
    ).toStrictEqual(["2026-03-15", "2026-03-24"]);
  });

  describe("a date group the layout does not offer", () => {
    const DORMANT = "end-day";

    it("loads a link with no layout and no group as it does the month, on a desktop", async () => {
      const api = serveCalendarApi();
      const plain = await loadCalendar(client, {
        filtering: { rules: [dateRule("2026-03-15")] },
      });
      const month = await loadCalendar(client, {
        filtering: { rules: [dateRule("2026-03-15")] },
        layout: "calendar-month",
      });

      expect(plain.grouping).toStrictEqual(month.grouping);
      expect(plain.groups?.query).toStrictEqual(month.groups?.query);
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(0);
    });

    it("loads a link with no layout as the table a phone opens on, which groups by it", async () => {
      serveCalendarApi();
      setViewportWidth(375);

      const data = await loadCalendar(client, {
        filtering: { rules: [dateRule("2026-03-15")] },
        grouping: { levels: [DORMANT] },
      });

      expect(data.grouping).toStrictEqual({ levels: [DORMANT] });
    });
  });

  describe("the metrics", () => {
    const TOTALS = {
      filtering: { rules: [monthRule("2026-03-04")] },
      grouping: { levels: ["body"] },
      layout: "totals",
    } as const;

    it("reads a metric layout's metrics over the table's days, with the default metrics, and reports the layout", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, TOTALS);

      expect(data.layout).toBe("totals");
      expect(data.metrics?.days).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(data.metrics?.metrics).toStrictEqual([
        "events",
        "unique-names",
        "unique-attributes",
        "days-with-events",
        "duration",
        "average-duration",
        "longest-duration",
      ]);
      expect(data.metrics?.data.total.map((value) => value.metric)).toContain(
        "events",
      );
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsTotalsCall),
      ).toHaveLength(1);
      expect(api.requests.catalog).toBe(1);
    });

    it("reads the days through the last the link names, and under the filter the events are read through", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, {
        ...TOTALS,
        filtering: {
          rules: [...RETROGRADE_FILTER, dateRule("2026-03-04", "2026-03-07")],
        },
      });
      const totals = api.requests.calendarEvents.find(
        isCalendarEventsTotalsCall,
      );

      expect(data.metrics?.days).toStrictEqual(["2026-03-04", "2026-03-07"]);
      expect(totals?.filtering).toStrictEqual([
        {
          field: "date",
          operator: "BETWEEN",
          values: ["2026-03-04", "2026-03-07"],
        },
        {
          field: "direction",
          operator: "IS_ANY_OF",
          values: ["direction-retrograde"],
        },
      ]);
    });

    it("reads the metrics the link names, and one a sort orders by without totalling it", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, {
        ...TOTALS,
        layout: "charts",
        selecting: { attributes: [], metrics: ["unique-names", "first-start"] },
        sorting: { levels: [{ field: "count", order: "ASCENDING" }] },
      });
      const totals = api.requests.calendarEvents.find(
        isCalendarEventsTotalsCall,
      );

      expect(data.metrics?.metrics).toStrictEqual(["unique-names"]);
      expect(data.metrics?.readMetrics).toStrictEqual([
        "unique-names",
        "events",
      ]);
      expect(readCalendarEventsMetrics(totals?.selection)).toStrictEqual([
        "unique-names",
        "events",
      ]);
      expect(
        data.metrics?.data.total.map((value) => value.metric),
      ).toStrictEqual(["unique-names"]);
    });

    it("compares with the period before only when the link compares and the grouping allows", async () => {
      const api = serveCalendarApi();
      const comparable = await loadCalendar(client, {
        ...TOTALS,
        display: ["colors", "compare"],
        grouping: { levels: ["weekday"] },
      });
      const dateGrouped = await loadCalendar(client, {
        ...TOTALS,
        display: ["colors", "compare"],
        grouping: { levels: ["month"] },
      });
      const plain = await loadCalendar(client, {
        ...TOTALS,
        grouping: { levels: ["weekday"] },
      });

      expect(
        api.requests.calendarEvents
          .filter(isCalendarEventsTotalsCall)
          .map((call) => readCalendarEventsDays(call.filtering)),
      ).toStrictEqual([
        ["2026-03-01", "2026-03-31"],
        ["2026-01-29", "2026-02-28"],
      ]);
      expect(comparable.metrics?.data.total[0]?.previous).toBe(1);
      expect(dateGrouped.metrics?.data.total[0]?.previous).toBeNull();
      expect(plain.metrics?.data.total[0]?.previous).toBeNull();
    });

    it("reads the same metrics once for two loads", async () => {
      const api = serveCalendarApi();

      await loadCalendar(client, TOTALS);
      await loadCalendar(client, {
        ...TOTALS,
        display: ["colors", "all-day-expanded"],
      });

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsTotalsCall),
      ).toHaveLength(1);
      expect(api.requests.catalog).toBe(1);
    });

    it("reads no metrics for a layout that is not a metric one, and the catalog once, to tell a metric from an attribute", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, {
        ...MARCH,
        selecting: { attributes: ["name"] },
      });

      expect(data.layout).toBe("calendar-week");
      expect(data.metrics).toBeNull();
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsTotalsCall),
      ).toHaveLength(0);
      expect(api.requests.catalog).toBe(1);
    });

    it("reports the layout a link with none opens on", async () => {
      serveCalendarApi();

      const desktop = await loadCalendar(client, {
        filtering: { rules: [dateRule("2026-03-15")] },
      });

      setViewportWidth(375);

      const phone = await loadCalendar(client, {
        filtering: { rules: [dateRule("2026-03-15")] },
      });

      expect(desktop.layout).toBe("calendar-month");
      expect(phone.layout).toBe("table");
    });

    it("fails the load when the metrics could not be read, and reads again on the next", async () => {
      const api = serveCalendarApi({ metricsError: "The metrics are down" });

      await expect(loadCalendar(client, TOTALS)).rejects.toThrow(
        "The metrics are down",
      );

      serveCalendarApi();

      await expect(loadCalendar(client, TOTALS)).resolves.toMatchObject({
        metrics: { days: ["2026-03-01", "2026-03-31"] },
      });
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsTotalsCall),
      ).toHaveLength(1);
    });

    it("reads a metric layout's totals and its groups, a request for each", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, {
        ...TOTALS,
        display: ["colors", "compare"],
        grouping: { levels: ["weekday"] },
      });

      expect(api.requests.calendarEvents).toHaveLength(5);
      expect(layoutCalendarCalls(api)).toHaveLength(4);
      expect(
        api.requests.calendarEvents.filter(
          (call) => Array.isArray(call.grouping) && call.grouping.length > 0,
        ),
      ).toHaveLength(2);
      expect(
        layoutCalendarCalls(api).filter(
          (call) =>
            !Array.isArray(call.grouping) &&
            Array.isArray(call.selection) &&
            call.selection.includes("events"),
        ),
      ).toHaveLength(2);
      expect(data.groups?.store.levels.get("")?.nodes.length).toBeGreaterThan(
        0,
      );
      expect(data.metrics?.data.total[0]).toStrictEqual({
        metric: "events",
        previous: 1,
        value: 4,
      });
    });

    it.each(["totals", "calendar-month"] as const)(
      "fails the load of %s when the catalog could not be read, as nothing else tells a metric from an attribute",
      async (layout) => {
        serveCalendarApi({ catalogError: "The catalog is down" });

        await expect(
          loadCalendar(client, { ...MARCH, layout }),
        ).rejects.toThrow("The catalog is down");
      },
    );
  });

  describe("the group tree", () => {
    const LEVELS = ["year", "month"];
    const GROUPED = {
      filtering: { rules: [dateRule("2026-03-15")] },
      grouping: { levels: LEVELS },
    } as const;
    const VENUS = [filterRule("body", "IS", ["body-venus"])];

    it.each([
      "calendar-month",
      "calendar-week",
      "calendar-day",
      "timeline",
      "table",
      "charts",
      "totals",
    ] as const)(
      "reads the tree of a grouped %s, the top level alone when nothing is open",
      async (layout) => {
        const api = serveCalendarApi();
        const data = await loadCalendar(client, { ...GROUPED, layout });

        expect(api.requests.calendarEvents.length).toBeGreaterThanOrEqual(1);
        expect(
          readCalendarEventsOpenKeys(api.requests.calendarEvents[0]?.filtering),
        ).toStrictEqual([]);
        expect(data.groups?.store.key).toBe(JSON.stringify(data.groups?.query));
        expect(data.groups?.store.levels.get("")?.nodes.length).toBeGreaterThan(
          0,
        );
      },
    );

    it("reads the month's tree by the month's request: every day counted, calendar-sized pages", async () => {
      const api = serveCalendarApi();

      await loadCalendar(client, { ...GROUPED, layout: "calendar-month" });

      expect(layoutCalendarCalls(api)[0]).toMatchObject({
        pagination: { page: 1, size: 500 },
      });
      // The days are counted by a read of the same groups, grouped by them too.
      expect(
        layoutCalendarCalls(api).map((call) => call.grouping),
      ).toContainEqual([expect.any(Array), ["end-day"]]);
      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(
        toDays(
          getLayoutDays(
            "calendar-month",
            parseCalendarDate("2026-03-15", new Date()),
          ).read,
        ),
      );
    });

    it("reads the table's tree over the whole month, by the page and rows the link names, with the columns counted", async () => {
      const api = serveCalendarApi();

      await loadCalendar(client, {
        ...GROUPED,
        filtering: { rules: [monthRule("2026-03-15")] },
        layout: "table",
        pagination: { page: 1, size: 1 },
        selecting: { attributes: ["name", "duration"] },
      });

      expect(layoutCalendarCalls(api)[0]).toMatchObject({
        pagination: { page: 1, size: 1 },
      });
      expect(layoutCalendarCalls(api)[0]?.selection).toStrictEqual(
        expect.arrayContaining(["name", "duration", "events"]),
      );
      expect(
        readCalendarEventsDays(layoutCalendarCalls(api)[0]?.filtering),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
    });

    it("reads only the table's first page of groups, where the month's and the timeline's read every page", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, {
        ...GROUPED,
        filtering: { rules: [monthRule("2026-03-15")] },
        grouping: { levels: ["month"] },
        layout: "table",
        pagination: { page: 1, size: 1 },
      });

      expect(layoutCalendarCalls(api)).toHaveLength(1);
      expect(data.groups?.store.levels.get("")?.page.count).toBeGreaterThan(1);
    });

    it("reads the metric layouts' tree with the metrics they read, those a sort orders by too, from one catalog read", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, {
        ...GROUPED,
        layout: "charts",
        selecting: { attributes: [], metrics: ["unique-names"] },
        sorting: { levels: [{ field: "duration", order: "ASCENDING" }] },
      });

      expect(layoutCalendarCalls(api)[0]?.selection).toStrictEqual(
        expect.arrayContaining(["unique-names", "total-duration", "events"]),
      );
      expect(data.metrics?.readMetrics).toStrictEqual([
        "unique-names",
        "duration",
      ]);
      expect(api.requests.catalog).toBe(1);
    });

    it("reads the table's tree for a link with no layout at a phone's width, and the month's on a desktop", async () => {
      const api = serveCalendarApi();

      await loadCalendar(client, { ...GROUPED });

      const afterMonth = api.requests.calendarEvents.length;

      expect(
        api.requests.calendarEvents
          .slice(0, afterMonth)
          .map((call) => call.grouping),
      ).toContainEqual([expect.any(Array), ["end-day"]]);

      setViewportWidth(375);
      await loadCalendar(client, { ...GROUPED });

      expect(api.requests.calendarEvents[afterMonth]?.selection).toStrictEqual(
        expect.arrayContaining(["name", "start", "end", "events"]),
      );
    });

    it("reads no tree without a grouping", async () => {
      const api = serveCalendarApi({ attributes: [] });
      const data = await loadCalendar(client, {
        ...GROUPED,
        grouping: { levels: [] },
        layout: "table",
      });

      expect(data.groups).toBeNull();
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsGroupCall),
      ).toHaveLength(0);
    });

    it("reads the groups open everywhere, and those open on a day for the month alone", async () => {
      const api = serveCalendarApi();
      const open = ["/0:year-2026", "2026-03-04/0:year-2026/1:month-2026-03"];

      await loadCalendar(client, {
        ...GROUPED,
        layout: "calendar-month",
        open,
      });

      const monthOpenKeys = layoutCalendarCalls(api)
        .filter(
          (call) =>
            !isCalendarEventsCountCall(call) &&
            !(
              isCalendarEventsEventPageCall(call) &&
              readCalendarEventsOpenKeys(call.filtering).length === 0
            ),
        )
        .map((call) => readCalendarEventsOpenKeys(call.filtering));

      expect(monthOpenKeys).toStrictEqual([
        [],
        ["year-2026"],
        ["year-2026", "month-2026-03"],
      ]);

      const beforeTable = api.requests.calendarEvents.length;

      await loadCalendar(client, { ...GROUPED, layout: "table", open });

      const tableOpenKeys = api.requests.calendarEvents
        .slice(beforeTable)
        .map((call) => readCalendarEventsOpenKeys(call.filtering));

      expect(tableOpenKeys).toStrictEqual([[], ["year-2026"]]);
    });

    it("reads an open group the data lacks once, and keeps it as a level with no groups", async () => {
      const api = serveCalendarApi();
      const data = await loadCalendar(client, {
        ...GROUPED,
        grouping: { levels: [...LEVELS, "day"] },
        layout: "table",
        open: ["/0:year-2026", "/0:year-2026/1:month-2027-01"],
      });

      expect(api.requests.calendarEvents).toHaveLength(4);
      expect(layoutCalendarCalls(api)).toHaveLength(3);
      expect(
        data.groups?.store.levels.get("/0:year-2026/1:month-2027-01")?.nodes,
      ).toHaveLength(0);
      expect(
        data.groups === null
          ? null
          : findMissing(
              data.groups.store,
              ["/0:year-2026", "/0:year-2026/1:month-2027-01"],
              3,
            ),
      ).toStrictEqual({ events: [], parents: [] });
    });

    it("sends the week's events while the tree is still being read, not after it", async () => {
      const api = serveCalendarApi({ groupPagesDelay: 50 });

      await loadCalendar(client, { ...GROUPED, layout: "calendar-week" });

      expect(api.pending.groupPagesAtEventPage[0]).toBeGreaterThan(0);
    });

    it("fails the load when the groups could not be read", async () => {
      serveCalendarApi({ groupPagesError: "The groups are down" });

      await expect(
        loadCalendar(client, { ...GROUPED, layout: "calendar-month" }),
      ).rejects.toThrow("The groups are down");
    });

    it("fails the load once when the groups and the metrics both fail, with no read left unhandled", async () => {
      serveCalendarApi({
        groupPagesError: "The groups are down",
        metricsError: "The metrics are down",
      });

      await expect(
        loadCalendar(client, { ...GROUPED, layout: "charts" }),
      ).rejects.toThrow(/are down/u);

      // A failure the load did not wait for would surface as an unhandled rejection by now.
      await new Promise((resolve) => {
        setTimeout(resolve, 50);
      });
    });

    it("fails the load when the bars' events fail, with the groups read beside them", async () => {
      const api = serveCalendarApi();

      api.fail("The events are down");

      await expect(
        loadCalendar(client, { ...GROUPED, layout: "calendar-month" }),
      ).rejects.toThrow("The events are down");
    });

    describe("the empty notice of a tree with no groups", () => {
      it("names the filter when the filter emptied the groups and events were there without it", async () => {
        serveCalendarApi({
          events: createBusyEvents("2026-03-12T14:00:00.000Z", 3),
        });

        const data = await loadCalendar(client, {
          ...GROUPED,
          filtering: { rules: [...VENUS, ...GROUPED.filtering.rules] },
          layout: "calendar-month",
        });

        expect(data.groups?.store.levels.get("")?.page.total).toBe(0);
        expect(data.emptiness).toStrictEqual({ kind: "filter" });
      });

      it("names no match when there are no events at all in the days", async () => {
        serveCalendarApi();

        const data = await loadCalendar(client, {
          ...GROUPED,
          filtering: { rules: [...VENUS, dateRule("2026-05-10")] },
          layout: "table",
        });

        expect(data.emptiness).toStrictEqual({ kind: "match" });
      });

      it.each([
        "calendar-month",
        "timeline",
        "table",
        "charts",
        "totals",
      ] as const)(
        "names nothing for a %s whose top level has groups",
        async (layout) => {
          serveCalendarApi();

          const data = await loadCalendar(client, { ...GROUPED, layout });

          expect(data.emptiness).toBeNull();
        },
      );

      it("names a month outside the data's range, as for any empty days", async () => {
        serveCalendarApi();

        const data = await loadCalendar(client, {
          ...GROUPED,
          filtering: { rules: [dateRule("2026-09-10")] },
          layout: "calendar-month",
        });

        expect(data.emptiness).toMatchObject({ kind: "range" });
      });
    });
  });

  describe("a load nobody waits for", () => {
    it("stops reading the pages that remain when its signal is aborted, and rejects", async () => {
      const api = serveCalendarApi({ events: WEEK_LONG_EVENTS });
      const firstPage = api.hold("eventPages");
      const firstGroupPage = api.hold("groupPages");
      const controller = new AbortController();
      const loading = loadCalendar(client, MARCH_WEEK, controller.signal);

      await Promise.all([firstPage.requested, firstGroupPage.requested]);
      controller.abort();
      firstPage.release();
      firstGroupPage.release();

      await expect(loading).rejects.toMatchObject({ name: "AbortError" });

      await api.settle();

      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
    });

    it("stops the other reads of the load when one fails", async () => {
      const api = serveCalendarApi({
        events: WEEK_LONG_EVENTS,
        groupPagesError: "The groups are down",
      });
      const firstEventPage = api.hold("eventPages");
      const firstGroupPage = api.hold("groupPages");
      const loading = loadCalendar(client, MARCH_WEEK);

      await Promise.all([firstEventPage.requested, firstGroupPage.requested]);
      firstGroupPage.release();

      try {
        await expect(loading).rejects.toThrow("The groups are down");
      } finally {
        firstEventPage.release();
      }

      await api.settle();

      // Only the first page, already requested when the groups failed, was sent.
      expect(
        api.requests.calendarEvents.filter(isCalendarEventsEventPageCall),
      ).toHaveLength(1);
    });
  });
});
