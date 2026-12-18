import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  dateFilter,
  inMarch,
  insertCalendarEvent,
  MARCH_FILTER,
  refreshTagViews,
  seedEvents,
  seedFilterTags,
  startEventsApplication,
  tagCalendarEvent,
} from "../../../../../testing/events-application";
import { tagRepository } from "../../../../../testing/tags/tag-repository";

import type {
  EventsApplication,
  FilterTags,
} from "../../../../../testing/events-application";
import type { Tag } from "@codebase/caelundas-db";

/** One group of a page, with its values and previews. */
interface NodeAnswer {
  childPage: null | PageAnswer;
  count: number;
  hasChildren: boolean;
  id: string;
  key: null | string;
  label: string;
  previews: null | PreviewAnswer[];
  values: null | ValueAnswer[];
}

/** One page of groups. */
interface PageAnswer {
  nodes: NodeAnswer[];
  pageInfo: { count: number; limit: number; page: number };
  parent: null | string;
  totalCount: number;
}

/** One preview of a group. */
interface PreviewAnswer {
  id: string;
  isPreview: boolean;
  label: string;
  level: number;
  values: ValueAnswer[];
}

/** One metric's value, as a response holds it. */
interface ValueAnswer {
  metric: string;
  previous: null | number;
  value: null | number;
}

const VALUES = "metric value previous";
const PREVIEW = `id isPreview label level values { ${VALUES} }`;
const NODE = `
  id key label count hasChildren values { ${VALUES} } previews { ${PREVIEW} }
`;
const METRICS = ["events", "duration", "average-duration"];

/**
 * Sends the eventGroupPages query with metric extras over HTTP to a Postgres
 * built by the real migration, and compares what each group carries with what
 * the metrics query answers over the events of that group's tag alone.
 */
describe("group pages metrics end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let base: Record<string, Tag>;
  let filterTags: FilterTags;
  let planetField: string;

  /** The pages the query answers, one level of childPage deep. */
  async function read(
    variables: Record<string, unknown>,
  ): Promise<PageAnswer[]> {
    const body = await application.query(
      `query GroupPages(
        $filter: EventFilterGroupInput
        $grouping: EventGroupingInput
        $parents: [ID!]
        $depth: Int
        $page: EventPageInput
        $extras: EventGroupExtrasInput
      ) {
        eventGroupPages(
          filter: $filter, grouping: $grouping
          parents: $parents, depth: $depth, page: $page, extras: $extras
        ) {
          parent totalCount pageInfo { count limit page }
          nodes {
            ${NODE}
            childPage { parent totalCount nodes { ${NODE} } }
          }
        }
      }`,
      { filter: MARCH_FILTER, ...variables },
    );

    expect(body.errors).toBeUndefined();

    return ((body.data ?? {}) as { eventGroupPages: PageAnswer[] })
      .eventGroupPages;
  }

  /** The metrics of the whole set of events under one planet tag. */
  async function measure(
    tag: null | string,
    compareToPrevious = false,
  ): Promise<ValueAnswer[]> {
    const body = await application.query(
      `query Metrics($input: MetricsInput!) {
        metrics(input: $input) { total { ${VALUES} } }
      }`,
      {
        input: {
          compareToPrevious,
          filter: inMarch({
            combinator: "AND",
            rules: [
              {
                filterOperator: "IS_ANY_OF",
                path: [planetField],
                values: [tag],
              },
            ],
          }),
          metrics: METRICS,
        },
      },
    );

    expect(body.errors).toBeUndefined();

    return ((body.data ?? {}) as { metrics: { total: ValueAnswer[] } }).metrics
      .total;
  }

  /** The node with a label on a page. */
  function find(page: PageAnswer | undefined, label: string): NodeAnswer {
    const node = page?.nodes.find((candidate) => candidate.label === label);

    if (node === undefined) {
      throw new Error(`No group ${label} on the page`);
    }

    return node;
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    base = await seedEvents(application.database);
    filterTags = await seedFilterTags(application.database);
    planetField = `tag:${filterTags.planet.key}`;

    const tags = tagRepository(application.database.dataSource);
    const venus = await tags.save(
      tags.create({ name: "Venus", parent: filterTags.planet, slug: "venus" }),
    );
    const mars = base["mars"];
    const retrograde = base["retrograde"];

    if (mars === undefined || retrograde === undefined) {
      throw new Error("The fixture seeds no Mars or Retrograde tag");
    }

    await tagCalendarEvent(application.database, "Moon Conjunct Mars", [mars]);
    await insertCalendarEvent(application.database, {
      end: "2026-02-10T02:00:00.000Z",
      name: "February Mars",
      start: "2026-02-10T00:00:00.000Z",
      tags: [retrograde],
    });
    await insertCalendarEvent(application.database, {
      end: "2026-02-15T00:00:00.000Z",
      name: "February Venus",
      start: "2026-02-15T00:00:00.000Z",
      tags: [venus],
    });
    await refreshTagViews(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("carries no values or previews unless metrics are asked for", async () => {
    expect.hasAssertions();

    const [page] = await read({
      grouping: { levels: [{ field: planetField }] },
    });

    expect(page?.nodes.every((node) => node.values === null)).toBe(true);
    expect(page?.nodes.every((node) => node.previews === null)).toBe(true);
  });

  it.each([false, true])(
    "gives each group the values the metrics query gives its events, compare %s",
    async (compare) => {
      expect.hasAssertions();

      const [page] = await read({
        extras: { compareToPrevious: compare, metrics: METRICS },
        grouping: { levels: [{ field: planetField }] },
      });
      const tagged = (page?.nodes ?? []).filter(({ key }) => key !== null);

      expect(tagged.length).toBeGreaterThan(1);

      for (const node of tagged) {
        expect(node.values).toStrictEqual(await measure(node.key, compare));
      }
    },
  );

  it("adds no level for the color grouping, so every group keeps its values", async () => {
    expect.hasAssertions();

    const levels = [{ field: planetField }];
    const variables = { depth: 2, extras: { metrics: METRICS } };
    const [plain] = await read({ ...variables, grouping: { levels } });
    const [colored] = await read({
      ...variables,
      grouping: { colorBy: { field: "month" }, levels },
    });

    expect(colored?.nodes.length).toBeGreaterThan(0);
    expect(colored?.nodes.every(({ childPage }) => childPage === null)).toBe(
      true,
    );
    expect(colored).toStrictEqual(plain);
  });

  it("gives a child page the values of its groups", async () => {
    expect.hasAssertions();

    const variables = {
      extras: { compareToPrevious: true, metrics: METRICS },
      grouping: { levels: [{ field: planetField }, { field: "month" }] },
    };
    const [top] = await read({ ...variables, depth: 2 });
    const mars = find(top, "Mars");
    const [children] = await read({ ...variables, parents: [mars.id] });

    expect(
      children?.nodes.map(({ key, values }) => [
        key,
        values?.map(({ previous, value }) => [previous, value]),
      ]),
    ).toStrictEqual([
      [
        "month_2026_02",
        [
          [1, 0],
          [120, 0],
          [120, null],
        ],
      ],
      [
        "month_2026_03",
        [
          [0, 2],
          [0, 90],
          [null, 90],
        ],
      ],
    ]);
    expect(children?.nodes.map(({ values }) => values)).toStrictEqual(
      mars.childPage?.nodes.map(({ values }) => values),
    );
  });

  it("gives a group the grouping does not split its child tags as previews", async () => {
    expect.hasAssertions();

    const [page] = await read({
      extras: { metrics: METRICS },
      grouping: { levels: [{ field: planetField }] },
    });
    const { previews } = find(page, "Mars");

    expect(previews).toMatchObject([
      { isPreview: true, label: "Retrograde", level: 1 },
    ]);
    expect(previews?.[0]?.values).toStrictEqual(
      await measure(base["retrograde"]?.key ?? null),
    );
    expect(find(page, "Planet Moon").previews).toStrictEqual([]);
  });

  it("includes a group only the previous days had, with no events, when compared", async () => {
    expect.hasAssertions();

    const grouping = { levels: [{ field: planetField }] };
    const [without] = await read({
      extras: { metrics: METRICS },
      grouping,
    });
    const [compared] = await read({
      extras: { compareToPrevious: true, metrics: METRICS },
      grouping,
    });
    const venus = find(compared, "Venus");

    expect(without?.nodes.map((node) => node.label)).not.toContain("Venus");
    expect(compared?.totalCount).toBe((without?.totalCount ?? 0) + 1);
    expect(venus.count).toBe(0);
    expect(venus.hasChildren).toBe(false);
    expect(
      venus.values?.find(({ metric }) => metric === "events"),
    ).toStrictEqual({ metric: "events", previous: 1, value: 0 });
  });

  // The facts answer "events"; "unique-names" sends the query to the events.
  describe.each(["events", "unique-names"])(
    "labels of the groups only the previous days had, measuring %s",
    (metric) => {
      it.each([
        {
          field: "day",
          labels: ["Monday, February 9, 2026", "Saturday, February 14, 2026"],
        },
        { field: "week", labels: ["Week of February 8, 2026"] },
        { field: "month", labels: ["February 2026"] },
        { field: "weekday", labels: ["Monday", "Saturday"] },
        { field: "hour", labels: ["7 PM"] },
        {
          field: "end-day",
          labels: ["Monday, February 9, 2026", "Saturday, February 14, 2026"],
        },
        { field: "end-week", labels: ["Week of February 8, 2026"] },
        { field: "end-month", labels: ["February 2026"] },
        { field: "end-weekday", labels: ["Monday"] },
        { field: "end-hour", labels: ["7 PM", "9 PM"] },
      ])("writes $field as $labels", async ({ field, labels }) => {
        expect.hasAssertions();

        const [page] = await read({
          extras: { compareToPrevious: true, metrics: [metric] },
          grouping: { levels: [{ field }] },
        });

        expect(
          page?.nodes
            .filter(({ count }) => count === 0)
            .map(({ label }) => label),
        ).toStrictEqual(labels);
      });

      it("names the group with no tag as the event tree does", async () => {
        expect.hasAssertions();

        const tags = [base["retrograde"], base["conjunct"], filterTags.aries];
        const variables = {
          extras: { compareToPrevious: true, metrics: [metric] },
          grouping: {
            levels: [{ field: "tag:*", tags: tags.map((tag) => tag?.key) }],
          },
        };
        const [compared] = await read(variables);
        const [previous] = await read({
          ...variables,
          filter: dateFilter("2026-02-01", "2026-02-28"),
        });
        const none = compared?.nodes.find(({ key }) => key === null);

        expect(none).toMatchObject({ count: 0, label: "No Tags" });
        expect(previous?.nodes.find(({ key }) => key === null)?.label).toBe(
          none?.label,
        );
      });
    },
  );
});
