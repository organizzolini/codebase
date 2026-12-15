import { renderHook } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { caelundasApi } from "../../../../../../../testing/api/caelundas-api";
import { serveGraphqlApi } from "../../../../../../../testing/api/graphql-api";
import {
  DatasetDocument,
  EventGroupsDocument,
  EventPageDocument,
  EventsDocument,
  MetricsDocument,
  SkyfieldDocument,
  TagRootsDocument,
  ViewsDocument,
} from "../../../../../../graphql/generated/operations";
import { useEventsApi } from "../../../../../layouts/components/layout-database-metrics/hooks/use-layout-metrics/hooks/use-metrics/hooks/use-events-api/use-events-api";

import {
  describeDataset,
  findEventGroups,
  findEventPage,
  findFacets,
  findViews,
  queryApi,
} from "./events-api.utilities";

const { findMetrics } = renderHook(() => useEventsApi()).result.current;

const PAGE = { flat: true, limit: 10, page: 1 };
const period = { end: "2026-02-01T00:00:00Z", start: "2026-01-01T00:00:00Z" };
const DAYS = ["2026-01-01", "2026-01-31"] as const;
const DATE_FILTER = {
  combinator: "AND" as const,
  rules: [
    { filterOperator: "BETWEEN" as const, path: ["date"], values: [...DAYS] },
  ],
};

describe("events api", () => {
  it("reads the dataset", async () => {
    expect.hasAssertions();

    const dataset = {
      count: 2,
      end: period.end,
      start: period.start,
      timezone: "UTC",
    };
    serveGraphqlApi(
      caelundasApi.query(DatasetDocument, () =>
        HttpResponse.json({ data: { dataset } }),
      ),
    );

    await expect(queryApi(DatasetDocument, {})).resolves.toStrictEqual({
      dataset,
    });
  });

  it("reads the events with a filter and a grouping", async () => {
    expect.hasAssertions();

    let received: unknown;
    serveGraphqlApi(
      caelundasApi.query(EventsDocument, ({ variables }) => {
        received = variables;
        return HttpResponse.json({ data: { events: [] } });
      }),
    );
    const variables = {
      filter: {
        combinator: "AND" as const,
        rules: [
          {
            filterOperator: "CONTAINS" as const,
            path: ["text"],
            values: ["moon"],
          },
        ],
      },
      grouping: { levels: [{ field: "month" }] },
    };

    await expect(queryApi(EventsDocument, variables)).resolves.toStrictEqual({
      events: [],
    });
    expect(received).toStrictEqual(variables);
  });

  it("reads the metrics of the dates, grouped, with the previous days'", async () => {
    expect.hasAssertions();

    let received: unknown;
    const values = [{ metric: "events" as const, previous: 4, value: 5 }];
    const answer = {
      groups: [
        {
          children: [],
          id: "/0:2026",
          isPreview: false,
          key: "2026",
          label: "2026",
          level: 0,
          path: null,
          rank: "2026",
          values,
        },
      ],
      timezone: "UTC",
      total: values,
    };
    serveGraphqlApi(
      caelundasApi.query(MetricsDocument, ({ variables }) => {
        received = variables;
        return HttpResponse.json({ data: { metrics: answer } });
      }),
    );
    const input = {
      compareToPrevious: true,
      filter: DATE_FILTER,
      grouping: [{ field: "year" }],
      metrics: ["events" as const],
    };

    await expect(findMetrics(input)).resolves.toStrictEqual(answer);
    expect(received).toStrictEqual({ input });
  });

  it("reads the tag roots", async () => {
    expect.hasAssertions();

    serveGraphqlApi(
      caelundasApi.query(TagRootsDocument, () =>
        HttpResponse.json({ data: { tagRoots: [] } }),
      ),
    );

    await expect(
      queryApi(TagRootsDocument, { filter: DATE_FILTER }),
    ).resolves.toStrictEqual({
      tagRoots: [],
    });
  });

  it("reads the views", async () => {
    expect.hasAssertions();

    const data = { defaultView: null, views: [] };
    serveGraphqlApi(
      caelundasApi.query(ViewsDocument, () => HttpResponse.json({ data })),
    );

    await expect(queryApi(ViewsDocument, {})).resolves.toStrictEqual(data);
  });

  it("reads the skyfield", async () => {
    expect.hasAssertions();

    const skyfield = {
      measurements: {
        bottomAltitudeDegrees: 0,
        fieldOfViewClamped: false,
        fieldOfViewLimitDegrees: 90,
        periodSeconds: 1,
        poleDistanceAboveScreen: 0,
        realTimeMultiple: 1,
        segmentsDrawn: 0,
        starsDrawn: 0,
        starsInCatalog: 0,
        svgLength: 0,
        topAltitudeDegrees: 90,
        verticalFieldOfViewDegrees: 90,
      },
      svg: "<svg />",
    };
    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, () =>
        HttpResponse.json({ data: { skyfield } }),
      ),
    );

    await expect(
      queryApi(SkyfieldDocument, { input: { height: 1, width: 1 } }),
    ).resolves.toStrictEqual({ skyfield });
  });

  it("reads the dataset's span as dates, or nothing for no data", async () => {
    expect.hasAssertions();

    serveGraphqlApi(
      caelundasApi.query(DatasetDocument, () =>
        HttpResponse.json({
          data: {
            dataset: {
              count: 2,
              end: period.end,
              start: period.start,
              timezone: "UTC",
            },
          },
        }),
      ),
    );

    await expect(describeDataset()).resolves.toStrictEqual({
      count: 2,
      end: new Date(period.end),
      start: new Date(period.start),
      timezone: "UTC",
    });

    serveGraphqlApi(
      caelundasApi.query(DatasetDocument, () =>
        HttpResponse.json({ data: { dataset: null } }),
      ),
    );

    await expect(describeDataset()).resolves.toBeNull();
  });

  it("asks for the events of the days with the filter and grouping, and reads their instants as dates", async () => {
    expect.hasAssertions();

    let received: unknown;
    serveGraphqlApi(
      caelundasApi.query(EventPageDocument, ({ variables }) => {
        received = variables;

        return HttpResponse.json({
          data: {
            eventPage: {
              groups: [],
              nodes: [
                {
                  durationMinutes: 0,
                  end: period.start,
                  groups: [[{ key: "k", label: "L", path: null, rank: null }]],
                  id: "e1",
                  name: "s",
                  note: "d",
                  start: period.start,
                  startLocalDay: "2026-01-01",
                  startLocalHour: 0,
                  tags: [{ depth: 1, id: "t", name: "T", path: "R / T" }],
                  timezone: "UTC",
                },
              ],
              pageInfo: { count: 1, limit: 10, page: 1 },
              totalCount: 1,
            },
          },
        });
      }),
    );

    const {
      events: [event],
    } = await findEventPage({
      days: DAYS,
      filter: { combinator: "AND", rules: [] },
      grouping: { levels: [{ field: "month" }] },
      page: PAGE,
    });

    expect(received).toStrictEqual({
      filter: DATE_FILTER,
      grouping: { levels: [{ field: "month" }] },
      page: PAGE,
      select: null,
      sort: [],
    });
    expect(event?.start).toStrictEqual(new Date(period.start));
    expect(event?.groups).toStrictEqual([
      [{ key: "k", label: "L", path: null, rank: null }],
    ]);
  });

  it("sends the selection and reads an unselected name and duration as empty", async () => {
    expect.hasAssertions();

    let received: unknown;
    serveGraphqlApi(
      caelundasApi.query(EventPageDocument, ({ variables }) => {
        received = variables;

        return HttpResponse.json({
          data: {
            eventPage: {
              groups: [],
              nodes: [
                {
                  durationMinutes: null,
                  end: period.start,
                  groups: [],
                  id: "e1",
                  name: null,
                  note: "d",
                  start: period.start,
                  startLocalDay: "2026-01-01",
                  startLocalHour: 0,
                  tags: [],
                  timezone: "UTC",
                },
              ],
              pageInfo: { count: 1, limit: 10, page: 1 },
              totalCount: 1,
            },
          },
        });
      }),
    );

    const {
      events: [event],
    } = await findEventPage({
      days: DAYS,
      page: PAGE,
      select: { columns: ["start"], tags: [] },
    });

    expect(received).toMatchObject({
      select: { columns: ["start"], tags: [] },
    });
    expect(event).toMatchObject({ durationMinutes: 0, name: "" });
  });

  it("asks for the events in the order of a sort, and for the order of their groups", async () => {
    expect.hasAssertions();

    let events: unknown;
    let groups: unknown;
    serveGraphqlApi(
      caelundasApi.query(EventPageDocument, ({ variables }) => {
        events = variables;

        return HttpResponse.json({
          data: {
            eventPage: {
              groups: [],
              nodes: [],
              pageInfo: { count: 0, limit: 10, page: 1 },
              totalCount: 0,
            },
          },
        });
      }),
      caelundasApi.query(EventGroupsDocument, ({ variables }) => {
        groups = variables;

        return HttpResponse.json({
          data: {
            eventGroups: [
              {
                children: [{ children: [], id: "/0:a/1:b" }],
                id: "/0:a",
              },
            ],
          },
        });
      }),
    );
    const query = {
      days: DAYS,
      grouping: { levels: [{ field: "month" }] },
      sort: [{ sortDirection: "DESC" as const, sortKey: "NAME" as const }],
    };

    await findEventPage({ ...query, page: PAGE });
    const order = await findEventGroups(query);
    const asked = {
      filter: DATE_FILTER,
      grouping: { levels: [{ field: "month" }] },
      sort: [
        { metric: "name", sortDirection: "DESC", sortKey: "METRIC", tag: null },
      ],
    };

    expect({ events, groups }).toStrictEqual({
      events: { ...asked, page: PAGE, select: null },
      groups: asked,
    });
    expect(order).toStrictEqual([
      { children: [{ children: [], id: "/0:a/1:b" }], id: "/0:a" },
    ]);
  });

  it("reads the group order with the date rule ahead of the caller's filter", async () => {
    expect.hasAssertions();

    const filters: unknown[] = [];
    serveGraphqlApi(
      caelundasApi.query(EventGroupsDocument, ({ variables }) => {
        filters.push(variables.filter);

        return HttpResponse.json({ data: { eventGroups: [] } });
      }),
    );
    const rule = {
      filterOperator: "CONTAINS" as const,
      path: ["text"],
      values: ["moon"],
    };

    await findEventGroups({
      days: DAYS,
      filter: { combinator: "AND", rules: [rule] },
    });

    expect(filters).toStrictEqual([
      { combinator: "AND", rules: [...DATE_FILTER.rules, rule] },
    ]);
  });

  it("reads the facets over the days, or over every event without them", async () => {
    expect.hasAssertions();

    const filters: unknown[] = [];
    serveGraphqlApi(
      caelundasApi.query(TagRootsDocument, ({ variables }) => {
        filters.push(variables.filter);

        return HttpResponse.json({ data: { tagRoots: [] } });
      }),
    );

    await findFacets(DAYS);
    await findFacets();

    expect(filters).toStrictEqual([DATE_FILTER, null]);
  });

  it("reads the views and the one the calendar opens on", async () => {
    expect.hasAssertions();

    const data = { defaultView: null, views: [] };
    serveGraphqlApi(
      caelundasApi.query(ViewsDocument, () => HttpResponse.json({ data })),
    );

    await expect(findViews()).resolves.toStrictEqual(data);
  });
});
