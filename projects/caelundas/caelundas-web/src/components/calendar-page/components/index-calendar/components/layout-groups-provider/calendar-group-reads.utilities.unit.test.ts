import { delay, HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { caelundasApi } from "../../../../../../../testing/api/caelundas-api";
import { serveGraphqlApi } from "../../../../../../../testing/api/graphql-api";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import {
  EventPageDocument,
  GroupPagesDocument,
} from "../../../../../../graphql/generated/operations";

import { readGroupTree } from "./calendar-group-reads.utilities";
import {
  findMissing,
  toGroupLevelsQuery,
} from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";

import type { FixtureEvent } from "../../../../../../../testing/calendar/calendar-fixture";
import type { GroupLevelsQuery } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";

/**
 * An event at noon, New York time, on a day of 2026.
 */
function onDay(day: string, name: string): FixtureEvent {
  return {
    end: `${day}T17:00:00.000Z`,
    id: `event-${name}`,
    name,
    note: "",
    start: `${day}T17:00:00.000Z`,
    tagIds: [],
    timezone: "America/New_York",
  };
}

/**
 * A query over the days given, grouped by the fields given, with pages of the size given.
 */
function toQuery(
  fields: readonly string[],
  options: Readonly<{ page?: number; pageSize?: number }> = {},
): GroupLevelsQuery {
  return toGroupLevelsQuery({
    days: ["2026-03-01", "2026-05-31"],
    extras: undefined,
    grouping: fields.map((field) => ({ field })),
    page: options.page,
    pageSize: options.pageSize ?? 100,
    select: undefined,
    sort: undefined,
  });
}

// March holds five days, the fifth with five events; April and May hold one each.
const MARCH_DAYS = ["01", "02", "03", "04", "05"].map((day) =>
  onDay(`2026-03-${day}`, `march-${day}`),
);
const FIFTH_DAY = ["a", "b", "c", "d"].map((name) =>
  onDay("2026-03-05", `march-05-${name}`),
);
const SEVERAL_MONTHS = [
  ...MARCH_DAYS,
  ...FIFTH_DAY,
  onDay("2026-04-10", "april"),
  onDay("2026-05-10", "spring"),
];
const FIFTH = "/0:2026-03/1:2026-03-05";

/**
 * The pages asked of each list, by the parents it names, in the order sent.
 */
function listPagesAsked(
  requests: readonly Readonly<{
    page?: null | undefined | { page?: null | number | undefined };
    parents?: null | readonly string[] | string | undefined;
  }>[],
): Record<string, number[]> {
  const asked: Record<string, number[]> = {};

  for (const request of requests) {
    const parents = [request.parents ?? []].flat().join(",");

    asked[parents] = [...(asked[parents] ?? []), request.page?.page ?? 1];
  }

  return asked;
}

describe(readGroupTree, () => {
  it("sends one group pages request for the top level, at the query's page, when nothing is open", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const query = toQuery(["month", "day"], { page: 2, pageSize: 2 });
    const tree = await readGroupTree(query, { isEveryPage: false, open: [] });

    expect(api.requests.groupPages).toHaveLength(1);
    expect(api.requests.groupPages[0]).toMatchObject({
      depth: 1,
      page: { limit: 2, page: 2 },
      parents: [],
    });
    expect(api.requests.eventPages).toHaveLength(0);
    expect(tree.query).toBe(query);
    expect(tree.store.key).toBe(JSON.stringify(query));
    expect(tree.store.levels.get("")?.page).toMatchObject({
      count: 2,
      page: 2,
      total: 3,
    });
  });

  it("reads the top level, one request for every open parent, and the events of each open last-level group", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const open = ["/0:2026-03", FIFTH];
    const tree = await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: false,
      open,
    });

    expect(listPagesAsked(api.requests.groupPages)).toStrictEqual({
      "": [1],
      "/0:2026-03": [1],
    });
    expect(api.requests.eventPages).toHaveLength(1);
    expect(api.requests.eventPages[0]).toMatchObject({ parent: FIFTH });
    expect([...tree.store.levels.keys()].toSorted()).toStrictEqual([
      "",
      "/0:2026-03",
    ]);
    expect(tree.store.levels.get("/0:2026-03")?.nodes).toHaveLength(5);
    expect(tree.store.events.get(FIFTH)?.events).toHaveLength(5);
    expect(findMissing(tree.store, open, 2)).toStrictEqual({
      events: [],
      parents: [],
    });
  });

  it("names every open parent in one request, whatever their depth", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    await readGroupTree(toQuery(["year", "month", "day"]), {
      isEveryPage: false,
      open: ["/0:2026", "/0:2026/1:2026-03", "/0:2026/1:2026-03/2:2026-03-05"],
    });

    expect(listPagesAsked(api.requests.groupPages)).toStrictEqual({
      "": [1],
      "/0:2026,/0:2026/1:2026-03": [1],
    });
    expect(api.requests.eventPages).toHaveLength(1);
  });

  it("has at most six open groups' events read at once, however many are open", async () => {
    const days = Array.from({ length: 8 }, (_, index) =>
      onDay(`2026-03-0${String(index + 1)}`, `day-${String(index + 1)}`),
    );
    const api = serveCalendarApi({ eventPagesDelay: 60, events: days });
    const open = days.map(({ start }) => `/0:${start.slice(0, 10)}`);
    const tree = await readGroupTree(toQuery(["day"]), {
      isEveryPage: false,
      open,
    });

    expect(api.requests.eventPages).toHaveLength(8);
    expect(api.pending.maximumEventPages).toBe(6);
    expect(tree.store.events.size).toBe(8);
  });

  it("reads only first pages without isEveryPage", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const tree = await readGroupTree(
      toQuery(["month", "day"], { pageSize: 2 }),
      {
        isEveryPage: false,
        open: ["/0:2026-03", FIFTH],
      },
    );

    expect(listPagesAsked(api.requests.groupPages)).toStrictEqual({
      "": [1],
      "/0:2026-03": [1],
    });
    expect(listPagesAsked(api.requests.eventPages)).toStrictEqual({ "": [1] });
    expect(tree.store.levels.get("")?.nodes).toHaveLength(2);
    expect(tree.store.events.get(FIFTH)?.events).toHaveLength(2);
  });

  it("reads the top level, each open level and each open group's events to the last page, one page after another", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const tree = await readGroupTree(
      toQuery(["month", "day"], { pageSize: 2 }),
      {
        isEveryPage: true,
        open: ["/0:2026-03", FIFTH],
      },
    );

    expect(listPagesAsked(api.requests.groupPages)).toStrictEqual({
      "": [1, 2],
      "/0:2026-03": [1, 2, 3],
    });
    expect(api.requests.eventPages.map(({ page }) => page?.page)).toStrictEqual(
      [1, 2, 3],
    );
    expect(tree.store.levels.get("")?.nodes).toHaveLength(3);
    expect(tree.store.levels.get("/0:2026-03")?.nodes).toHaveLength(5);
    expect(tree.store.events.get(FIFTH)?.events).toHaveLength(5);
    expect(tree.store.events.get(FIFTH)?.page.page).toBe(3);
  });

  it("starts the top level at the query's page and reads on to the last", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    await readGroupTree(toQuery(["month"], { page: 2, pageSize: 1 }), {
      isEveryPage: true,
      open: [],
    });

    expect(listPagesAsked(api.requests.groupPages)).toStrictEqual({
      "": [2, 3],
    });
  });

  it("leaves an open id the answers hold nothing for with an empty level or no events, and reads nothing twice", async () => {
    serveGraphqlApi(
      caelundasApi.query(GroupPagesDocument, () =>
        HttpResponse.json({ data: { eventGroupPages: [] } }),
      ),
      caelundasApi.query(EventPageDocument, () =>
        HttpResponse.json({
          data: {
            eventPage: {
              nodes: [],
              pageInfo: { count: 1, limit: 100, page: 1 },
              totalCount: 0,
            },
          },
        }),
      ),
    );

    const open = ["/0:2026-03", "/0:2026-03/1:2026-03-09"];
    const tree = await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: true,
      open,
    });

    expect(tree.store.levels.get("/0:2026-03")?.nodes).toStrictEqual([]);
    expect(tree.store.levels.get("")?.page.total).toBe(0);
    expect(
      tree.store.events.get("/0:2026-03/1:2026-03-09")?.events,
    ).toStrictEqual([]);
    expect(findMissing(tree.store, open, 2)).toStrictEqual({
      events: [],
      parents: [],
    });
  });

  it("asks for an open id the mock API's answers lack once", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const open = ["/0:2026-03/1:2026-03-09", "/0:2026-09"];
    const tree = await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: false,
      open,
    });

    expect(api.requests.groupPages).toHaveLength(2);
    expect(api.requests.eventPages).toHaveLength(1);
    expect(findMissing(tree.store, open, 2)).toStrictEqual({
      events: [],
      parents: [],
    });
  });

  it("reads the events of an open id it first asked for as a parent, once the top level shows it has no children", async () => {
    const parentsAsked: string[][] = [];
    const eventsAsked: (null | string | undefined)[] = [];

    serveGraphqlApi(
      caelundasApi.query(GroupPagesDocument, ({ variables }) => {
        const parents = [variables.parents ?? []].flat();

        parentsAsked.push(parents);

        return HttpResponse.json({
          data: {
            eventGroupPages:
              parents.length > 0
                ? []
                : [
                    {
                      nodes: [
                        {
                          childPage: null,
                          columnCounts: null,
                          count: 1,
                          dayCounts: null,
                          eventPage: null,
                          hasChildren: false,
                          id: "/0:2026-03",
                          key: "2026-03",
                          label: "March",
                          level: 0,
                          previews: null,
                          values: null,
                        },
                      ],
                      pageInfo: { count: 1, limit: 100, page: 1 },
                      parent: "",
                      totalCount: 1,
                    },
                  ],
          },
        });
      }),
      caelundasApi.query(EventPageDocument, ({ variables }) => {
        eventsAsked.push(variables.parent);

        return HttpResponse.json({
          data: {
            eventPage: {
              nodes: [],
              pageInfo: { count: 1, limit: 100, page: 1 },
              totalCount: 0,
            },
          },
        });
      }),
    );

    const open = ["/0:2026-03"];
    const tree = await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: true,
      open,
    });

    // The first round cannot tell it from a parent; the second reads its events, which is nothing to ask a level of again.
    expect(parentsAsked).toStrictEqual([[], ["/0:2026-03"]]);
    expect(eventsAsked).toStrictEqual(["/0:2026-03"]);
    expect(tree.store.events.has("/0:2026-03")).toBe(true);
    expect(findMissing(tree.store, open, 2)).toStrictEqual({
      events: [],
      parents: [],
    });
  });

  it("takes each later page from the page it asked for, not the page the answer names, so a wrong echo cannot loop", async () => {
    const pagesAsked: number[] = [];

    serveGraphqlApi(
      caelundasApi.query(GroupPagesDocument, ({ variables }) => {
        pagesAsked.push(variables.page?.page ?? 1);

        // Whatever page is asked, the answer says it is the first of three.
        return HttpResponse.json({
          data: {
            eventGroupPages: [
              {
                nodes: [],
                pageInfo: { count: 3, limit: 100, page: 1 },
                parent: "",
                totalCount: 0,
              },
            ],
          },
        });
      }),
    );

    await readGroupTree(toQuery(["month", "day"]), {
      isEveryPage: true,
      open: [],
    });

    expect(pagesAsked).toStrictEqual([1, 2, 3]);
  });

  it("stops the event workers once a read has failed, rather than reading on for a load that has failed", async () => {
    let asked = 0;

    serveGraphqlApi(
      caelundasApi.query(GroupPagesDocument, () =>
        HttpResponse.json({ data: { eventGroupPages: [] } }),
      ),
      caelundasApi.query(EventPageDocument, async () => {
        asked += 1;

        if (asked === 1) {
          return HttpResponse.json({
            errors: [{ message: "The events are down" }],
          });
        }

        await delay(30);

        return HttpResponse.json({
          data: {
            eventPage: {
              nodes: [],
              pageInfo: { count: 1, limit: 100, page: 1 },
              totalCount: 0,
            },
          },
        });
      }),
    );

    const open = Array.from(
      { length: 24 },
      (_unused, index) =>
        `/0:2026-03/1:2026-03-${String(index + 1).padStart(2, "0")}`,
    );

    await expect(
      readGroupTree(toQuery(["month", "day"]), { isEveryPage: false, open }),
    ).rejects.toThrow("The events are down");

    // Let any worker that did not stop read on.
    await delay(200);

    expect(asked).toBeLessThan(open.length);
  });

  it("stops reading the pages of one group once a read of another has failed", async () => {
    const pagesAsked: string[] = [];
    const slow = "/0:2026-03/1:2026-03-01";
    const failing = "/0:2026-03/1:2026-03-02";

    serveGraphqlApi(
      caelundasApi.query(GroupPagesDocument, () =>
        HttpResponse.json({ data: { eventGroupPages: [] } }),
      ),
      caelundasApi.query(EventPageDocument, async ({ variables }) => {
        if (variables.parent === failing) {
          return HttpResponse.json({
            errors: [{ message: "The events are down" }],
          });
        }

        pagesAsked.push(
          `${variables.parent ?? ""}:${String(variables.page?.page ?? 1)}`,
        );
        await delay(30);

        return HttpResponse.json({
          data: {
            eventPage: {
              nodes: [],
              pageInfo: {
                count: 5,
                limit: 100,
                page: variables.page?.page ?? 1,
              },
              totalCount: 0,
            },
          },
        });
      }),
    );

    await expect(
      readGroupTree(toQuery(["month", "day"]), {
        isEveryPage: true,
        open: [slow, failing],
      }),
    ).rejects.toThrow("The events are down");

    // Let any worker that did not stop read on.
    await delay(200);

    expect(pagesAsked).toStrictEqual([`${slow}:1`]);
  });

  it("fails when a read fails", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    api.fail("The groups are down");

    await expect(
      readGroupTree(toQuery(["month", "day"]), {
        isEveryPage: false,
        open: [FIFTH],
      }),
    ).rejects.toThrow("The groups are down");
  });

  it("sends no further group page request once aborted, and rejects", async () => {
    const api = serveCalendarApi({
      events: SEVERAL_MONTHS,
      groupPagesDelay: 50,
    });
    const controller = new AbortController();
    const reading = readGroupTree(toQuery(["month"], { pageSize: 1 }), {
      isEveryPage: true,
      open: [],
      signal: controller.signal,
    });

    await vi.waitFor(() => {
      expect(api.requests.groupPages).toHaveLength(1);
    });
    controller.abort();

    await expect(reading).rejects.toMatchObject({ name: "AbortError" });

    // Let any loop that did not stop read on.
    await delay(200);

    expect(api.requests.groupPages).toHaveLength(1);
  });

  it("sends no further event page request once aborted, and rejects", async () => {
    const api = serveCalendarApi({
      eventPagesDelay: 50,
      events: SEVERAL_MONTHS,
    });
    const controller = new AbortController();
    const reading = readGroupTree(toQuery(["month", "day"], { pageSize: 2 }), {
      isEveryPage: true,
      open: ["/0:2026-03", FIFTH],
      signal: controller.signal,
    });

    await vi.waitFor(() => {
      expect(api.requests.eventPages).toHaveLength(1);
    });
    controller.abort();

    await expect(reading).rejects.toMatchObject({ name: "AbortError" });

    await delay(200);

    expect(api.requests.eventPages).toHaveLength(1);
  });

  it("sends nothing when it is aborted before it begins", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    await expect(
      readGroupTree(toQuery(["month"]), {
        isEveryPage: true,
        open: [],
        signal: AbortSignal.abort(),
      }),
    ).rejects.toMatchObject({ name: "AbortError" });

    expect(api.requests.groupPages).toHaveLength(0);
  });
});
