import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { caelundasApi } from "../../../../../testing/api/caelundas-api";
import { serveGraphqlApi } from "../../../../../testing/api/graphql-api";
import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { FIXTURE_TAGS } from "../../../../../testing/calendar/calendar-fixture";
import {
  DatasetDocument,
  EventPageDocument,
  EventsDocument,
  SkyfieldDocument,
  TagRootsDocument,
} from "../../../../graphql/generated/operations";

import {
  describeDataset,
  findEventPage,
  findFacets,
  queryApi,
} from "./events-api.utilities";
import { readCalendarEvents } from "./hooks/use-open-group-loader/calendar-events-api.utilities";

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

  it("asks for the events in the order of a sort", async () => {
    expect.hasAssertions();

    let events: unknown;
    serveGraphqlApi(
      caelundasApi.query(EventPageDocument, ({ variables }) => {
        events = variables;

        return HttpResponse.json({
          data: {
            eventPage: {
              nodes: [],
              pageInfo: { count: 0, limit: 10, page: 1 },
              totalCount: 0,
            },
          },
        });
      }),
    );

    await findEventPage({
      days: DAYS,
      grouping: { levels: [{ field: "month" }] },
      page: PAGE,
      sort: [{ sortDirection: "DESC" as const, sortKey: "NAME" as const }],
    });

    expect(events).toStrictEqual({
      filter: DATE_FILTER,
      grouping: { levels: [{ field: "month" }] },
      page: PAGE,
      select: null,
      sort: [
        { metric: "name", sortDirection: "DESC", sortKey: "METRIC", tag: null },
      ],
    });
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

  it("batches multiple calendarEvents calls through the mocked API with grouping, selection, and filtering", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi({
      tags: [
        ...FIXTURE_TAGS,
        {
          hiddenFrom: ["filter", "group"],
          id: "hidden_tag",
          name: "Hidden",
          parentId: null,
        },
        {
          hiddenFrom: ["filter"],
          id: "group_only_tag",
          name: "Group Only",
          parentId: null,
        },
      ],
    });
    const results = await readCalendarEvents([
      {
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
        ],
        grouping: [["body"]],
        selection: [{ column: "name" }, { tag: "sign" }, { metric: "events" }],
        sorting: [
          { metric: "events", sortDirection: "DESC", sortKey: "METRIC" },
        ],
      },
      {
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
        ],
        grouping: [["aspect_simple"]],
        selection: [{ metric: "events" }],
      },
      {
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
          {
            field: "group_only_tag",
            operator: "IS_NONE_OF",
            values: ["group_only_tag"],
          },
        ],
        pagination: { limit: 2, page: 1 },
        selection: [{ column: "start" }, { tag: "body" }],
      },
    ]);

    expect(api.requests.calendarEventsBatches).toBe(1);
    expect(api.requests.calendarEvents).toHaveLength(3);
    expect(results[0]?.values).toStrictEqual([
      { metric: "events", previous: null, value: 4 },
    ]);
    expect(results[0]?.groupPage?.nodes[0]?.values).toStrictEqual([
      { metric: "events", previous: null, value: 2 },
      { metric: "column:name", previous: null, value: 2 },
      { metric: "tag:sign", previous: null, value: 2 },
    ]);
    expect(results[0]?.groupPage?.nodes.some((node) => node.key === null)).toBe(
      false,
    );
    expect(results[1]?.groupPage?.nodes.some((node) => node.key === null)).toBe(
      true,
    );
    expect(results[2]?.eventPage?.events).toHaveLength(2);
    expect(results[2]?.eventPage?.events[0]?.name).toBe("");

    await expect(
      readCalendarEvents([
        {
          filtering: [
            {
              field: "hidden_tag",
              operator: "IS_ANY_OF",
              values: ["hidden_tag"],
            },
          ],
        },
      ]),
    ).rejects.toThrow("isFilterable and isGroupable flags are off");
  });
});
