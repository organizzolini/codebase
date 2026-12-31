import { delay, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  caelundasApi,
  serveCaelundasApi,
} from "../../../../../../../testing/api/caelundas-api";
import { createTestQueryClient } from "../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../testing/calendar/calendar-api/calendar-api";
import { CalendarEventsDocument } from "../../../../../../graphql/generated/operations";

import { readGroupTree } from "./calendar-group-reads.utilities";
import { toGroupFacetsQuery } from "./hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities";

import type { FixtureEvent } from "../../../../../../../testing/calendar/calendar-fixture";
import type { GroupFacetsQuery } from "./hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";

/**
 * An event at noon, New York time, on a day of 2026.
 */
function onDay(day: string, name: string): FixtureEvent {
  return {
    attributeIds: [],
    end: `${day}T17:00:00.000Z`,
    id: `event-${name}`,
    name,
    note: "",
    start: `${day}T17:00:00.000Z`,
    timezone: "America/New_York",
  };
}

/**
 * A query over the days given, grouped by the fields given, with pages of the size given.
 */
function toQuery(
  fields: readonly string[],
  options: Readonly<{ page?: number; pageSize?: number }> = {},
): GroupFacetsQuery {
  return toGroupFacetsQuery({
    days: ["2026-03-01", "2026-05-31"],
    extras: undefined,
    grouping: { facets: fields },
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

const client = createTestQueryClient();

describe(readGroupTree, () => {
  beforeEach(() => {
    client.clear();
  });

  it("sends one calendarEvents request for the top facet, at the query's page, when nothing is open", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });
    const query = toQuery(["month", "day"], { page: 2, pageSize: 2 });
    const tree = await readGroupTree(client, query, {
      isEveryPage: false,
    });

    expect(api.requests.calendarEvents).toHaveLength(1);
    expect(api.requests.calendarEvents[0]).toMatchObject({
      grouping: [["month"]],
      pagination: { page: 2, size: 2 },
    });
    expect(tree.query).toBe(query);
    expect(tree.store.key).toBe(JSON.stringify(query));
    expect(tree.store.facets.get("")?.page).toMatchObject({
      count: 2,
      page: 2,
      total: 3,
    });
  });

  it("starts the top facet at the query's page and reads on to the last, in order", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    const tree = await readGroupTree(
      client,
      toQuery(["month"], { page: 2, pageSize: 1 }),
      { isEveryPage: true },
    );

    expect(
      api.requests.calendarEvents.map((call) => call.pagination?.page),
    ).toStrictEqual([2, 3]);
    expect(
      tree.store.facets.get("")?.nodes.map(({ key }) => key),
    ).toStrictEqual(["month-2026-04", "month-2026-05"]);
  });

  it("takes each later page from the page it asked for, not the page the answer names, so a wrong echo cannot loop", async () => {
    const pagesAsked: number[] = [];

    serveCaelundasApi(
      caelundasApi.query(CalendarEventsDocument, ({ variables }) => {
        pagesAsked.push(variables.query.pagination.page);
        return HttpResponse.json({
          data: {
            calendarEventsByPath: [
              {
                eventPage: null,
                groupPage: {
                  nodes: [],
                  pageInfo: { count: 3, page: 1, size: 100 },
                  totalCount: 0,
                },
                timezone: "UTC",
              },
            ],
          },
        });
      }),
    );

    await readGroupTree(client, toQuery(["month", "day"]), {
      isEveryPage: true,
    });

    // Two pages asked at once may arrive in either order.
    expect(
      pagesAsked.toSorted((first, second) => first - second),
    ).toStrictEqual([1, 2, 3]);
  });

  it("fails when a read fails", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    api.fail("The groups are down");

    await expect(
      readGroupTree(client, toQuery(["month", "day"]), {
        isEveryPage: false,
      }),
    ).rejects.toThrow("The groups are down");
  });

  it("sends no later page once aborted, and rejects", async () => {
    const api = serveCalendarApi({
      events: SEVERAL_MONTHS,
      groupPagesDelay: 50,
    });
    const controller = new AbortController();
    const reading = readGroupTree(client, toQuery(["month"], { pageSize: 1 }), {
      isEveryPage: true,
      signal: controller.signal,
    });

    await vi.waitFor(() => {
      expect(api.requests.calendarEvents).toHaveLength(1);
    });
    controller.abort();

    await expect(reading).rejects.toMatchObject({ name: "AbortError" });

    // Let any loop that did not stop read on.
    await delay(200);

    expect(api.requests.calendarEvents).toHaveLength(1);
  });

  it("sends nothing when it is aborted before it begins", async () => {
    const api = serveCalendarApi({ events: SEVERAL_MONTHS });

    await expect(
      readGroupTree(client, toQuery(["month"]), {
        isEveryPage: true,
        signal: AbortSignal.abort(),
      }),
    ).rejects.toMatchObject({ name: "AbortError" });

    expect(api.requests.calendarEvents).toHaveLength(0);
  });
});
