import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { serveGraphqlApi } from "../../../../../../testing/graphql-api";
import {
  mockDatasetQuery,
  mockEventGroupsQuery,
  mockEventMetricsQuery,
  mockEventPageQuery,
  mockEventsQuery,
  mockFacetsQuery,
  mockSkyfieldQuery,
  mockViewsQuery,
  mockWindowsQuery,
} from "../../../../../graphql/generated/mocks";
import {
  DatasetDocument,
  EventsDocument,
  FacetsDocument,
  SkyfieldDocument,
  ViewsDocument,
  WindowsDocument,
} from "../../../../../graphql/generated/operations";

import {
  describeDataset,
  findEventGroups,
  findEventMetrics,
  findEventPage,
  findFacets,
  findLayoutWindows,
  findViews,
  queryApi,
} from "./events-api.utilities";

const PAGE = { flat: true, number: 1, size: 10 };
const period = { end: "2026-02-01T00:00:00Z", start: "2026-01-01T00:00:00Z" };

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
      mockDatasetQuery(() => HttpResponse.json({ data: { dataset } })),
    );

    await expect(queryApi(DatasetDocument, {})).resolves.toStrictEqual({
      dataset,
    });
  });

  it("reads the events of a period with a filter and a grouping", async () => {
    expect.hasAssertions();

    let received: unknown;
    serveGraphqlApi(
      mockEventsQuery(({ variables }) => {
        received = variables;
        return HttpResponse.json({ data: { events: [] } });
      }),
    );
    const variables = {
      filter: {
        combinator: "AND" as const,
        rules: [{ operator: "contains", path: ["text"], values: ["moon"] }],
      },
      grouping: { levels: [{ field: "month" }] },
      period,
    };

    await expect(queryApi(EventsDocument, variables)).resolves.toStrictEqual({
      events: [],
    });
    expect(received).toStrictEqual(variables);
  });

  it("reads the metrics of a period, grouped, with the previous period's", async () => {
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
      mockEventMetricsQuery(({ variables }) => {
        received = variables;
        return HttpResponse.json({ data: { eventMetrics: answer } });
      }),
    );
    const input = {
      compareToPrevious: true,
      grouping: [{ field: "year" }],
      metrics: ["events" as const],
      period,
    };

    await expect(findEventMetrics(input)).resolves.toStrictEqual(answer);
    expect(received).toStrictEqual({ input });
  });

  it("reads the facets", async () => {
    expect.hasAssertions();

    serveGraphqlApi(
      mockFacetsQuery(() => HttpResponse.json({ data: { facets: [] } })),
    );

    await expect(queryApi(FacetsDocument, { period })).resolves.toStrictEqual({
      facets: [],
    });
  });

  it("reads the views", async () => {
    expect.hasAssertions();

    const data = { defaultView: null, views: [] };
    serveGraphqlApi(mockViewsQuery(() => HttpResponse.json({ data })));

    await expect(queryApi(ViewsDocument, {})).resolves.toStrictEqual(data);
  });

  it("reads the windows", async () => {
    expect.hasAssertions();

    const windows = { columnMinutes: null, read: period, visible: period };
    serveGraphqlApi(
      mockWindowsQuery(() => HttpResponse.json({ data: { windows } })),
    );

    await expect(
      queryApi(WindowsDocument, {
        anchor: period.start,
        layout: "MONTH",
      }),
    ).resolves.toStrictEqual({ windows });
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
      mockSkyfieldQuery(() => HttpResponse.json({ data: { skyfield } })),
    );

    await expect(
      queryApi(SkyfieldDocument, { input: { height: 1, width: 1 } }),
    ).resolves.toStrictEqual({ skyfield });
  });

  it("reads the dataset's span as dates, or nothing for no data", async () => {
    expect.hasAssertions();

    serveGraphqlApi(
      mockDatasetQuery(() =>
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
      mockDatasetQuery(() => HttpResponse.json({ data: { dataset: null } })),
    );

    await expect(describeDataset()).resolves.toBeNull();
  });

  it("asks for a period's events with the filter and grouping, and reads their instants as dates", async () => {
    expect.hasAssertions();

    let received: unknown;
    serveGraphqlApi(
      mockEventPageQuery(({ variables }) => {
        received = variables;

        return HttpResponse.json({
          data: {
            eventPage: {
              events: [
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
              groups: [],
              page: { count: 1, number: 1, size: 10 },
              total: 1,
            },
          },
        });
      }),
    );

    const {
      events: [event],
    } = await findEventPage({
      filter: { combinator: "AND", rules: [] },
      grouping: { levels: [{ field: "month" }] },
      page: PAGE,
      period: { end: new Date(period.end), start: new Date(period.start) },
    });

    expect(received).toStrictEqual({
      filter: { combinator: "AND", rules: [] },
      grouping: { levels: [{ field: "month" }] },
      page: PAGE,
      period: {
        end: "2026-02-01T00:00:00.000Z",
        start: "2026-01-01T00:00:00.000Z",
      },
      select: null,
      sort: null,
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
      mockEventPageQuery(({ variables }) => {
        received = variables;

        return HttpResponse.json({
          data: {
            eventPage: {
              events: [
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
              groups: [],
              page: { count: 1, number: 1, size: 10 },
              total: 1,
            },
          },
        });
      }),
    );

    const {
      events: [event],
    } = await findEventPage({
      page: PAGE,
      period: { end: new Date(period.end), start: new Date(period.start) },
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
      mockEventPageQuery(({ variables }) => {
        events = variables;

        return HttpResponse.json({
          data: {
            eventPage: {
              events: [],
              groups: [],
              page: { count: 0, number: 1, size: 10 },
              total: 0,
            },
          },
        });
      }),
      mockEventGroupsQuery(({ variables }) => {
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
      grouping: { levels: [{ field: "month" }] },
      period: { end: new Date(period.end), start: new Date(period.start) },
      sort: [{ direction: "desc" as const, key: "name" }],
    };

    await findEventPage({ ...query, page: PAGE });
    const order = await findEventGroups(query);
    const asked = {
      filter: null,
      grouping: { levels: [{ field: "month" }] },
      period: {
        end: "2026-02-01T00:00:00.000Z",
        start: "2026-01-01T00:00:00.000Z",
      },
      sort: [{ direction: "desc", key: "name" }],
    };

    expect({ events, groups }).toStrictEqual({
      events: { ...asked, page: PAGE, select: null },
      groups: asked,
    });
    expect(order).toStrictEqual([
      { children: [{ children: [], id: "/0:a/1:b" }], id: "/0:a" },
    ]);
  });

  it("reads the facets over a period, or over every event without one", async () => {
    expect.hasAssertions();

    const periods: unknown[] = [];
    serveGraphqlApi(
      mockFacetsQuery(({ variables }) => {
        periods.push(variables.period);

        return HttpResponse.json({ data: { facets: [] } });
      }),
    );

    await findFacets({
      end: new Date(period.end),
      start: new Date(period.start),
    });
    await findFacets();

    expect(periods).toStrictEqual([
      { end: "2026-02-01T00:00:00.000Z", start: "2026-01-01T00:00:00.000Z" },
      null,
    ]);
  });

  it("reads the views and the one the calendar opens on", async () => {
    expect.hasAssertions();

    const data = { defaultView: null, views: [] };
    serveGraphqlApi(mockViewsQuery(() => HttpResponse.json({ data })));

    await expect(findViews()).resolves.toStrictEqual(data);
  });

  it("reads the windows of a view as dates, naming the view and scale as the API does", async () => {
    expect.hasAssertions();

    let received: unknown;
    serveGraphqlApi(
      mockWindowsQuery(({ variables }) => {
        received = variables;

        return HttpResponse.json({
          data: {
            windows: {
              columnMinutes: null,
              read: period,
              visible: period,
            },
          },
        });
      }),
    );

    await expect(
      findLayoutWindows({
        agendaDays: 7,
        anchor: new Date(period.start),
        layout: "day",
        scale: "quarter",
      }),
    ).resolves.toStrictEqual({
      read: { end: new Date(period.end), start: new Date(period.start) },
      visible: { end: new Date(period.end), start: new Date(period.start) },
    });
    expect(received).toStrictEqual({
      agendaDays: 7,
      anchor: "2026-01-01T00:00:00.000Z",
      layout: "DAY",
      scale: "QUARTER",
    });
  });
});
