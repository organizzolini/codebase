import { HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { serveGraphqlApi } from "@codebase/interface/testing";

import { caelundasApi } from "../../../testing/api/caelundas-api";
import { createTestQueryClient } from "../../../testing/api/query-client";
import { serveCalendarApi } from "../../../testing/calendar/calendar-api/calendar-api";
import { FIXTURE_ATTRIBUTES } from "../../../testing/calendar/calendar-fixture";
import {
  AttributesDocument,
  SkyfieldDocument,
} from "../../graphql/generated/operations";

import {
  describeDataset,
  findEventPage,
  findFacets,
  queryApi,
  readCalendarEvents,
} from "./events-api.utilities";

import type {
  MockCall,
  MockRule,
} from "../../../testing/calendar/calendar-api/calendar-request";
import type { FilterNodeInput } from "../../graphql/generated/operations";
import type { CalendarEventsCall } from "./events-api.types";

const PAGE = { flat: true, page: 1, size: 10 };
const period = { end: "2026-02-01T00:00:00Z", start: "2026-01-01T00:00:00Z" };
const DAYS = ["2026-01-01", "2026-01-31"] as const;

const client = createTestQueryClient();

/** A call's variables, from the mock's flat shape. */
function asks({
  filtering,
  grouping,
  pagination = { page: 1, size: 100 },
  selection,
  sorting,
}: Partial<MockCall>): CalendarEventsCall {
  const query: CalendarEventsCall["query"] = { pagination };

  if (filtering) {
    query.filtering = {
      root: { and: filtering.map((rule) => toNode(rule)) },
    } as NonNullable<CalendarEventsCall["query"]["filtering"]>;
  }

  if (grouping) {
    query.grouping = { levels: grouping.map(([level = ""]) => level) };
  }

  if (selection) query.selecting = { attributes: selection };
  if (sorting) query.sorting = { levels: sorting };

  return { query };
}

/** One flat rule as a node of the tree. */
function toNode({
  combinator,
  field,
  items = [],
  operator,
  values = [],
}: MockRule): FilterNodeInput {
  if (combinator === "OR") return { or: items.map((item) => toNode(item)) };

  const condition = {
    field: field ?? values[0] ?? "",
    operator: operator === "CONTAINS" || field === "date" ? operator : "IS",
    values,
  } as NonNullable<FilterNodeInput["condition"]>;

  return operator === "IS_NONE_OF" ? { not: { condition } } : { condition };
}

describe("events api", () => {
  beforeEach(() => {
    client.clear();
  });

  it("reads the attributes", async () => {
    expect.hasAssertions();

    serveGraphqlApi(
      caelundasApi.query(AttributesDocument, () =>
        HttpResponse.json({ data: { attributes: { attributes: [] } } }),
      ),
    );

    await expect(
      queryApi(AttributesDocument, {
        filtering: {
          root: {
            condition: {
              field: "date",
              operator: "BETWEEN",
              values: [...DAYS],
            },
          },
        },
      }),
    ).resolves.toStrictEqual({
      attributes: { attributes: [] },
    });
  });

  it("reads the skyfield", async () => {
    expect.hasAssertions();

    const skyfield = {};
    serveGraphqlApi(
      caelundasApi.query(SkyfieldDocument, () =>
        HttpResponse.json({ data: { skyfield } }),
      ),
    );

    await expect(
      queryApi(SkyfieldDocument, { input: {} }),
    ).resolves.toStrictEqual({ skyfield });
  });

  it("reads the dataset's span as dates via calendarEvents with no date rule, or nothing for no data", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi({
      events: [
        {
          attributeIds: [],
          end: "2026-01-10T00:00:00.000Z",
          id: "e1",
          name: "First",
          note: "",
          start: period.start,
          timezone: "America/Chicago",
        },
        {
          attributeIds: [],
          end: "2026-02-15T00:00:00.000Z",
          id: "e2",
          name: "Last",
          note: "",
          start: period.end,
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
          attributeIds: ["body-sun"],
          end: period.start,
          id: "e1",
          name: "s",
          note: "d",
          start: period.start,
          timezone: "UTC",
        },
      ],
    });

    const {
      events: [event],
    } = await findEventPage(client, {
      days: DAYS,
      filter: null,
      grouping: { levels: ["month"] },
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
          attributeIds: [],
          end: period.start,
          id: "e1",
          name: "s",
          note: "d",
          start: period.start,
          timezone: "UTC",
        },
      ],
    });

    const {
      events: [event],
    } = await findEventPage(client, {
      days: DAYS,
      page: PAGE,
      select: { attributes: [], columns: ["start"] },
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
      grouping: { levels: ["month"] },
      page: PAGE,
      sort: [{ field: "name" as const, order: "DESCENDING" as const }],
    });

    expect(api.requests.calendarEvents).toStrictEqual([
      {
        filtering: [{ field: "date", operator: "BETWEEN", values: [...DAYS] }],
        pagination: { page: 1, size: 10 },
        sorting: [{ field: "name", order: "DESCENDING" }],
      },
    ]);
  });

  it("reads the facets over the days through attributes, or over every event without them", async () => {
    expect.hasAssertions();

    const received: { query: string; variables: Record<string, unknown> }[] =
      [];
    serveGraphqlApi(
      caelundasApi.operation(({ query, variables }) => {
        received.push({ query, variables });

        return HttpResponse.json({ data: { attributes: { attributes: [] } } });
      }),
    );

    await findFacets(client, DAYS);
    await findFacets(client);

    expect(received.every((entry) => /\battributes\b/u.test(entry.query))).toBe(
      true,
    );
    expect(received.map((entry) => entry.variables)).toStrictEqual([
      {
        filtering: {
          root: {
            condition: {
              field: "date",
              operator: "BETWEEN",
              values: [...DAYS],
            },
          },
        },
      },
      {},
    ]);
  });

  it("answers multiple calendarEvents calls through the mocked API with grouping, selection, and filtering", async () => {
    expect.hasAssertions();

    const api = serveCalendarApi({
      attributes: [
        ...FIXTURE_ATTRIBUTES,
        {
          hiddenFrom: ["filter", "group"],
          id: "hidden_attribute",
          name: "Hidden",
          parentId: null,
        },
        {
          hiddenFrom: ["filter"],
          id: "group_only_attribute",
          name: "Group Only",
          parentId: null,
        },
      ],
    });
    const results = await readCalendarEvents(client, [
      asks({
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
      }),
      asks({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
        ],
        grouping: [["simple-aspect-conjunct"]],
        selection: ["events"],
      }),
      asks({
        filtering: [
          {
            field: "date",
            operator: "BETWEEN",
            values: ["2026-03-01", "2026-03-31"],
          },
          {
            field: "group_only_attribute",
            operator: "IS_NONE_OF",
            values: ["group_only_attribute"],
          },
        ],
        pagination: { page: 1, size: 2 },
        selection: ["start", "body"],
      }),
    ]);

    expect(api.requests.calendarEvents).toHaveLength(3);
    // A grouped read answers no total: the page reads it apart.
    expect(results[0]?.values).toStrictEqual([]);
    expect(results[0]?.groupPage?.nodes[0]?.values).toStrictEqual([
      { metric: "events", previous: null, value: 2 },
      { metric: "name", previous: null, value: 2 },
      { metric: "sign", previous: null, value: 1 },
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
        asks({
          filtering: [
            {
              field: "hidden_attribute",
              operator: "IS_ANY_OF",
              values: ["hidden_attribute"],
            },
          ],
        }),
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        asks({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2020-01-01", "2020-01-02"],
            },
            {
              field: "hidden_attribute",
              operator: "IS_ANY_OF",
              values: ["hidden_attribute"],
            },
          ],
        }),
      ]),
    ).resolves.toHaveLength(1);
  });

  it("validates filtering, grouping, and selection rules up front even on empty event sets", async () => {
    expect.hasAssertions();

    serveCalendarApi({
      attributes: [
        ...FIXTURE_ATTRIBUTES,
        {
          hiddenFrom: ["filter", "group"],
          id: "hidden_filter_attribute",
          name: "Hidden Filter",
          parentId: null,
        },
        {
          hiddenFrom: ["group"],
          id: "no_group_attribute",
          name: "No Group",
          parentId: null,
        },
        {
          hiddenFrom: ["select"],
          id: "no_select_attribute",
          name: "No Select",
          parentId: null,
        },
      ],
      events: [],
    });

    // Finding 1: non-filterable field and value are accepted; attribute: prefix and unknown attribute still fail on empty events
    await expect(
      readCalendarEvents(client, [
        asks({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2020-01-01", "2020-01-02"],
            },
            {
              field: "hidden_filter_attribute",
              operator: "IS_ANY_OF",
              values: ["hidden_filter_attribute"],
            },
          ],
        }),
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        asks({
          filtering: [
            {
              operator: "IS_ANY_OF",
              values: ["hidden_filter_attribute"],
            },
          ],
        }),
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        asks({
          filtering: [
            {
              field: "attribute:body",
              operator: "IS_ANY_OF",
              values: ["body-mars"],
            },
          ],
        }),
      ]),
    ).rejects.toThrow('Attribute keys must not use the "attribute:" prefix');

    await expect(
      readCalendarEvents(client, [
        asks({
          filtering: [
            {
              field: "body",
              operator: "IS_ANY_OF",
              values: ["attribute:body-mars"],
            },
          ],
        }),
      ]),
    ).rejects.toThrow('Attribute keys must not use the "attribute:" prefix');

    await expect(
      readCalendarEvents(client, [
        asks({
          filtering: [
            {
              combinator: "OR",
              items: [
                {
                  field: "hidden_filter_attribute",
                  operator: "IS_ANY_OF",
                  values: ["hidden_filter_attribute"],
                },
              ],
            },
          ],
        }),
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        asks({
          filtering: [
            {
              field: "text",
              operator: "CONTAINS",
              values: ["attribute:mars"],
            },
          ],
        }),
      ]),
    ).resolves.toHaveLength(1);

    await expect(
      readCalendarEvents(client, [
        asks({
          filtering: [
            {
              field: "unknown_attribute",
              operator: "IS_ANY_OF",
              values: ["unknown_attribute"],
            },
          ],
        }),
      ]),
    ).rejects.toThrow('Unknown attribute "unknown_attribute"');

    // Finding 2: grouping validates every level (empty level, attribute: prefix, unknown attribute, isGroupable)
    await expect(
      readCalendarEvents(client, [
        asks({ grouping: [["body"], ["attribute:sign"]] }),
      ]),
    ).rejects.toThrow('Attribute keys must not use the "attribute:" prefix');

    await expect(
      readCalendarEvents(client, [
        asks({ grouping: [["body"], ["unknown_group_attribute"]] }),
      ]),
    ).rejects.toThrow('Unknown grouping entry "unknown_group_attribute"');

    await expect(
      readCalendarEvents(client, [
        asks({ grouping: [["body"], ["no_group_attribute"]] }),
      ]),
    ).rejects.toThrow(
      "The attribute no_group_attribute cannot be grouped by: its isGroupable flag is off.",
    );

    // Finding 2: selection validates attribute: prefix, unknown attribute, and isSelectable
    await expect(
      readCalendarEvents(client, [asks({ selection: ["attribute:body"] })]),
    ).rejects.toThrow('Attribute keys must not use the "attribute:" prefix');

    await expect(
      readCalendarEvents(client, [
        asks({ selection: ["unknown_select_attribute"] }),
      ]),
    ).rejects.toThrow('Unknown selection "unknown_select_attribute"');

    await expect(
      readCalendarEvents(client, [
        asks({ selection: ["no_select_attribute"] }),
      ]),
    ).rejects.toThrow(
      "The attribute no_select_attribute cannot be selected: its isSelectable flag is off.",
    );

    await expect(
      readCalendarEvents(client, [
        asks({
          sorting: [{ field: "attribute:body", order: "ASCENDING" }],
        }),
      ]),
    ).rejects.toThrow('Attribute keys must not use the "attribute:" prefix');

    await expect(
      readCalendarEvents(client, [
        asks({
          sorting: [{ field: "unknown_sort_attribute", order: "ASCENDING" }],
        }),
      ]),
    ).rejects.toThrow('Unknown attribute "unknown_sort_attribute"');

    await expect(
      readCalendarEvents(client, [
        asks({ grouping: [["body_south-lunar-node"]] }),
      ]),
    ).rejects.toThrow('Unknown grouping entry "body_south-lunar-node"');
  });

  it("groups and filters by week and preserves mixed METRIC + ATTRIBUTE sort priority", async () => {
    expect.hasAssertions();

    serveCalendarApi();

    // Finding 3: week grouping emits Sunday-anchored keys and filtering matches the same weeks
    const [weekGroups, weekFiltered, metricThenAttribute, attributeThenMetric] =
      await readCalendarEvents(client, [
        asks({
          filtering: [
            {
              field: "date",
              operator: "BETWEEN",
              values: ["2026-03-01", "2026-03-31"],
            },
          ],
          grouping: [["week"]],
          selection: ["events"],
        }),
        asks({
          filtering: [
            {
              field: "week",
              operator: "IS_ANY_OF",
              values: ["week-2026-03-01"],
            },
          ],
        }),
        // Finding 7: METRIC precedes ATTRIBUTE -> Mercury Retrograde (long duration) sorts before instant events
        asks({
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
        }),
        // ATTRIBUTE precedes METRIC -> body ASC sorts by rank: Sun, Mercury, Venus
        asks({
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
        }),
      ]);

    expect(weekGroups?.groupPage?.nodes.map((node) => node.key)).toStrictEqual([
      "week-2026-02-22",
      "week-2026-03-01",
      "week-2026-03-15",
      "week-2026-03-22",
    ]);
    expect(weekGroups?.groupPage?.nodes[0]?.label).toBe(
      "Week of February 22, 2026",
    );
    expect(
      weekFiltered?.eventPage?.events.map((event) => event.id),
    ).toStrictEqual(["event-mars-conjunct-venus"]);
    expect(
      metricThenAttribute?.eventPage?.events.map((event) => event.id),
    ).toStrictEqual([
      "event-mercury-retrograde",
      "event-sun-ingress-aries",
      "event-mars-conjunct-venus",
      "event-venus-ingress-aries",
    ]);
    expect(
      attributeThenMetric?.eventPage?.events.map((event) => event.id),
    ).toStrictEqual([
      "event-sun-ingress-aries",
      "event-mercury-retrograde",
      "event-mars-conjunct-venus",
      "event-venus-ingress-aries",
    ]);
  });
});
