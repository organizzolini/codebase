import { HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { caelundasApi } from "../../../testing/api/caelundas-api";
import { createTestQueryClient } from "../../../testing/api/query-client";
import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { FIXTURE_TAGS } from "../../../testing/calendar/calendar-fixture";
import {
  SkyfieldDocument,
  TagsDocument,
} from "../../graphql/generated/operations";

import {
  describeDataset,
  findEventPage,
  findFacets,
  queryApi,
  readCalendarEvents,
} from "./events-api.utilities";

const PAGE = { flat: true, limit: 10, page: 1 };
const period = { end: "2026-02-01T00:00:00Z", start: "2026-01-01T00:00:00Z" };
const DAYS = ["2026-01-01", "2026-01-31"] as const;

const client = createTestQueryClient();

describe("events api", () => {
  beforeEach(() => {
    client.clear();
  });

  it("reads the tags", async () => {
    expect.hasAssertions();

    serveGraphqlApi(
      caelundasApi.query(TagsDocument, () =>
        HttpResponse.json({ data: { tags: [] } }),
      ),
    );

    await expect(
      queryApi(TagsDocument, {
        filtering: [{ field: "date", operator: "BETWEEN", values: [...DAYS] }],
      }),
    ).resolves.toStrictEqual({
      tags: [],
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

  it("reads the dataset's span as dates via calendarEvents with no date rule, or nothing for no data", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi({
      events: [
        {
          end: "2026-01-10T00:00:00.000Z",
          id: "e1",
          name: "First",
          note: "",
          start: period.start,
          tagIds: [],
          timezone: "America/Chicago",
        },
        {
          end: "2026-02-15T00:00:00.000Z",
          id: "e2",
          name: "Last",
          note: "",
          start: period.end,
          tagIds: [],
          timezone: "America/Chicago",
        },
      ],
    });

    await expect(describeDataset(client)).resolves.toStrictEqual({
      count: 2,
      end: new Date(period.end),
      start: new Date(period.start),
      timezone: "America/Chicago",
    });
    expect(api.requests.calendarEvents).toStrictEqual([
      {
        pagination: { page: 1, size: 1 },
        selection: ["events", "first-start", "last-start"],
      },
    ]);

    serveCalendarApi({ events: [] });
    client.clear();

    await expect(describeDataset(client)).resolves.toBeNull();
  });

  it("asks for the events of the days with the filter through ungrouped calendarEvents, and reads their instants as dates", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi({
      events: [
        {
          end: period.start,
          id: "e1",
          name: "s",
          note: "d",
          start: period.start,
          tagIds: ["body_luminary_sun"],
          timezone: "UTC",
        },
      ],
    });

    const {
      events: [event],
    } = await findEventPage(client, {
      days: DAYS,
      filter: { combinator: "AND", rules: [] },
      grouping: { levels: [{ field: "month" }] },
      page: PAGE,
    });

    expect(api.requests.calendarEvents).toStrictEqual([
      {
        filtering: [{ field: "date", operator: "BETWEEN", values: [...DAYS] }],
        pagination: { page: 1, size: 10 },
      },
    ]);
    expect(event?.start).toStrictEqual(new Date(period.start));
    expect(event?.startLocalDay).toBe("2026-01-01");
    expect(event?.startLocalHour).toBe(0);
  });

  it("sends the selection and reads an unselected name and duration as empty", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi({
      events: [
        {
          end: period.start,
          id: "e1",
          name: "s",
          note: "d",
          start: period.start,
          tagIds: [],
          timezone: "UTC",
        },
      ],
    });

    const {
      events: [event],
    } = await findEventPage(client, {
      days: DAYS,
      page: PAGE,
      select: { columns: ["start"], tags: [] },
    });

    expect(api.requests.calendarEvents[0]).toMatchObject({
      selection: ["start"],
    });
    expect(event).toMatchObject({ durationMinutes: 0, name: "" });
  });

  it("asks for the events in the order of a sort", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi({ events: [] });

    await findEventPage(client, {
      days: DAYS,
      grouping: { levels: [{ field: "month" }] },
      page: PAGE,
      sort: [{ sortDirection: "DESC" as const, sortKey: "NAME" as const }],
    });

    expect(api.requests.calendarEvents).toStrictEqual([
      {
        filtering: [{ field: "date", operator: "BETWEEN", values: [...DAYS] }],
        pagination: { page: 1, size: 10 },
        sorting: [{ field: "name", order: "DESCENDING" }],
      },
    ]);
  });

  it("reads the facets over the days through tags, or over every event without them", async () => {
    expect.hasAssertions();

    const received: { query: string; variables: Record<string, unknown> }[] =
      [];
    serveGraphqlApi(
      caelundasApi.operation(({ query, variables }) => {
        received.push({ query, variables });

        return HttpResponse.json({ data: { tags: [] } });
      }),
    );

    await findFacets(client, DAYS);
    await findFacets(client);

    expect(received.every((entry) => /\btags\b/u.test(entry.query))).toBe(true);
    expect(received.map((entry) => entry.variables)).toStrictEqual([
      {
        filtering: [{ field: "date", operator: "BETWEEN", values: [...DAYS] }],
      },
      {},
    ]);
  });

  it("answers multiple calendarEvents calls through the mocked API with grouping, selection, and filtering", async () => {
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
    const results = await readCalendarEvents(client, [
      {
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
        ],
        grouping: [["body"]],
        selection: ["name", "sign", "events"],
        sorting: [{ field: "events", order: "DESCENDING" }],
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
        selection: ["events"],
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
        pagination: { page: 1, size: 2 },
        selection: ["start", "body"],
      },
    ]);

    expect(api.requests.calendarEvents).toHaveLength(3);
    // A grouped read answers no total: the page reads it apart.
    expect(results[0]?.values).toStrictEqual([]);
    expect(results[0]?.groupPage?.nodes[0]?.values).toStrictEqual([
      { metric: "events", previous: null, value: 2 },
      { metric: "name", previous: null, value: 2 },
      { metric: "sign", previous: null, value: 2 },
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
      readCalendarEvents(client, [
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
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        {
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2020-01-01", "2020-01-02"],
            },
            {
              field: "hidden_tag",
              operator: "IS_ANY_OF",
              values: ["hidden_tag"],
            },
          ],
        },
      ]),
    ).resolves.toHaveLength(1);
  });

  it("validates filtering, grouping, and selection rules up front even on empty event sets", async () => {
    expect.hasAssertions();

    serveCalendarApi({
      events: [],
      tags: [
        ...FIXTURE_TAGS,
        {
          hiddenFrom: ["filter", "group"],
          id: "hidden_filter_tag",
          name: "Hidden Filter",
          parentId: null,
        },
        {
          hiddenFrom: ["group"],
          id: "no_group_tag",
          name: "No Group",
          parentId: null,
        },
        {
          hiddenFrom: ["select"],
          id: "no_select_tag",
          name: "No Select",
          parentId: null,
        },
      ],
    });

    // Finding 1: non-filterable field and value are accepted; tag: prefix and unknown tag still fail on empty events
    await expect(
      readCalendarEvents(client, [
        {
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2020-01-01", "2020-01-02"],
            },
            {
              field: "hidden_filter_tag",
              operator: "IS_ANY_OF",
              values: ["hidden_filter_tag"],
            },
          ],
        },
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        {
          filtering: [
            {
              operator: "IS_ANY_OF",
              values: ["hidden_filter_tag"],
            },
          ],
        },
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        {
          filtering: [
            {
              field: "tag:body",
              operator: "IS_ANY_OF",
              values: ["body_planet_mars"],
            },
          ],
        },
      ]),
    ).rejects.toThrow('Tag keys must not use the "tag:" prefix');

    await expect(
      readCalendarEvents(client, [
        {
          filtering: [
            {
              field: "body",
              operator: "IS_ANY_OF",
              values: ["tag:body_planet_mars"],
            },
          ],
        },
      ]),
    ).rejects.toThrow('Tag keys must not use the "tag:" prefix');

    await expect(
      readCalendarEvents(client, [
        {
          filtering: [
            {
              combinator: "OR",
              items: [
                {
                  field: "hidden_filter_tag",
                  operator: "IS_ANY_OF",
                  values: ["hidden_filter_tag"],
                },
              ],
            },
          ],
        },
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        {
          filtering: [
            {
              field: "text",
              operator: "CONTAINS",
              values: ["tag:mars"],
            },
          ],
        },
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        {
          filtering: [
            {
              field: "unknown_tag",
              operator: "IS_ANY_OF",
              values: ["unknown_tag"],
            },
          ],
        },
      ]),
    ).rejects.toThrow('Unknown tag "unknown_tag"');

    // Finding 2: grouping validates every level (empty level, tag: prefix, unknown tag, isGroupable)
    await expect(
      readCalendarEvents(client, [{ grouping: [["body"], []] }]),
    ).rejects.toThrow("at least one");

    await expect(
      readCalendarEvents(client, [{ grouping: [["body"], ["tag:sign"]] }]),
    ).rejects.toThrow('Tag keys must not use the "tag:" prefix');

    await expect(
      readCalendarEvents(client, [
        { grouping: [["body"], ["unknown_group_tag"]] },
      ]),
    ).rejects.toThrow('Unknown grouping entry "unknown_group_tag"');

    await expect(
      readCalendarEvents(client, [{ grouping: [["body"], ["no_group_tag"]] }]),
    ).rejects.toThrow(
      "The tag no_group_tag cannot be grouped by: its isGroupable flag is off.",
    );

    // Finding 2: selection validates tag: prefix, unknown tag, and isSelectable
    await expect(
      readCalendarEvents(client, [{ selection: ["tag:body"] }]),
    ).rejects.toThrow('Tag keys must not use the "tag:" prefix');

    await expect(
      readCalendarEvents(client, [{ selection: ["unknown_select_tag"] }]),
    ).rejects.toThrow('Unknown selection "unknown_select_tag"');

    await expect(
      readCalendarEvents(client, [{ selection: ["no_select_tag"] }]),
    ).rejects.toThrow(
      "The tag no_select_tag cannot be selected: its isSelectable flag is off.",
    );

    await expect(
      readCalendarEvents(client, [
        {
          sorting: [{ field: "tag:body", order: "ASCENDING" }],
        },
      ]),
    ).rejects.toThrow('Tag keys must not use the "tag:" prefix');

    await expect(
      readCalendarEvents(client, [
        {
          sorting: [{ field: "unknown_sort_tag", order: "ASCENDING" }],
        },
      ]),
    ).rejects.toThrow('Unknown tag "unknown_sort_tag"');

    await expect(
      readCalendarEvents(client, [
        { grouping: [["body_point_south-lunar-node"]] },
      ]),
    ).rejects.toThrow('Unknown grouping entry "body_point_south-lunar-node"');
  });

  it("groups and filters by during_week and preserves mixed METRIC + TAG sort priority", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    // Finding 3: during_week grouping emits Sunday-anchored keys and filtering matches overlapping weeks
    const [weekGroups, weekFiltered, metricThenTag, tagThenMetric] =
      await readCalendarEvents(client, [
        {
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-03-01", "2026-03-31"],
            },
          ],
          grouping: [["during_week"]],
          selection: ["events"],
        },
        {
          filtering: [
            {
              field: "during_week",
              operator: "IS_ANY_OF",
              values: ["during_week_2026_03_01"],
            },
          ],
        },
        // Finding 7: METRIC precedes TAG -> Mercury Retrograde (long duration) sorts before instant events
        {
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-03-01", "2026-03-31"],
            },
          ],
          sorting: [
            { field: "duration", order: "DESCENDING" },
            { field: "body", order: "ASCENDING" },
          ],
        },
        // TAG precedes METRIC -> body tag ASC sorts Sun/Mars/Mercury/Venus order first
        {
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-03-01", "2026-03-31"],
            },
          ],
          sorting: [
            { field: "body", order: "ASCENDING" },
            { field: "duration", order: "DESCENDING" },
          ],
        },
      ]);

    expect(weekGroups?.groupPage?.nodes.map((node) => node.key)).toStrictEqual([
      "during_week_2026_03_01",
      "during_week_2026_03_08",
      "during_week_2026_03_15",
      "during_week_2026_03_22",
    ]);
    expect(weekGroups?.groupPage?.nodes[0]?.label).toBe(
      "Week of March 1, 2026",
    );
    expect(
      weekFiltered?.eventPage?.events.map((event) => event.id),
    ).toStrictEqual(["event-mercury-retrograde", "event-mars-conjunct-venus"]);
    expect(
      metricThenTag?.eventPage?.events.map((event) => event.id),
    ).toStrictEqual([
      "event-mercury-retrograde",
      "event-mars-conjunct-venus",
      "event-sun-ingress-aries",
      "event-venus-ingress-aries",
    ]);
    expect(
      tagThenMetric?.eventPage?.events.map((event) => event.id),
    ).toStrictEqual([
      "event-mars-conjunct-venus",
      "event-mercury-retrograde",
      "event-sun-ingress-aries",
      "event-venus-ingress-aries",
    ]);
  });
});
