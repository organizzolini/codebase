import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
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

/** One group of the metrics query. */
interface MetricGroupAnswer {
  children: MetricGroupAnswer[];
  id: string;
  isPreview: boolean;
  label: string;
  level: number;
  values: ValueAnswer[];
}

/** One group of a page, with its values and previews. */
interface NodeAnswer {
  childPage: null | PageAnswer;
  count: number;
  hasChildren: boolean;
  id: string;
  label: string;
  previews: MetricGroupAnswer[] | null;
  values: null | ValueAnswer[];
}

/** One page of groups. */
interface PageAnswer {
  nodes: NodeAnswer[];
  pageInfo: { count: number; limit: number; page: number };
  parent: null | string;
  totalCount: number;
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
  id label count hasChildren values { ${VALUES} } previews { ${PREVIEW} }
`;
const METRICS = ["events", "duration", "average-duration"];

/**
 * Sends the eventGroupPages query with metric extras over HTTP to a Postgres
 * built by the real migration, and compares what each group carries with what
 * the metrics query answers for the same group.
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

  /** The metric tree the metrics query answers, every group by id. */
  async function measure(
    levels: unknown[],
    compareToPrevious: boolean,
  ): Promise<Map<string, MetricGroupAnswer>> {
    const body = await application.query(
      `query Metrics($input: MetricsInput!) {
        metrics(input: $input) {
          groups {
            ${PREVIEW}
            children { ${PREVIEW} children { ${PREVIEW} } }
          }
        }
      }`,
      {
        input: {
          compareToPrevious,
          filter: MARCH_FILTER,
          grouping: levels,
          metrics: METRICS,
        },
      },
    );

    expect(body.errors).toBeUndefined();

    const groups = (
      (body.data ?? {}) as { metrics: { groups: MetricGroupAnswer[] } }
    ).metrics.groups;
    const found = new Map<string, MetricGroupAnswer>();
    const walk = (list: MetricGroupAnswer[]): void => {
      for (const group of list) {
        found.set(group.id, group);
        walk(group.children);
      }
    };

    walk(groups);

    return found;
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
    planetField = `tag:${filterTags.planet.id}`;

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
    "gives each group the values the metrics query gives it, compare %s",
    async (compare) => {
      expect.hasAssertions();

      const levels = [{ field: planetField }, { field: "month" }];
      const measured = await measure(levels, compare);
      const [page] = await read({
        depth: 2,
        extras: { compareToPrevious: compare, metrics: METRICS },
        grouping: { levels },
      });

      expect(page?.nodes.length).toBeGreaterThan(0);

      for (const node of page?.nodes ?? []) {
        expect(node.values).toStrictEqual(measured.get(node.id)?.values);

        for (const child of node.childPage?.nodes ?? []) {
          expect(child.values).toStrictEqual(measured.get(child.id)?.values);
        }
      }
    },
  );

  it("adds no level for the color grouping, so every group keeps its values", async () => {
    expect.hasAssertions();

    const levels = [{ field: planetField }];
    const measured = await measure(levels, false);
    const [page] = await read({
      depth: 2,
      extras: { metrics: METRICS },
      grouping: { colorBy: { field: "month" }, levels },
    });

    expect(page?.nodes.length).toBeGreaterThan(0);

    for (const node of page?.nodes ?? []) {
      expect(node.childPage?.nodes ?? []).toHaveLength(0);
      expect(node.values).toStrictEqual(measured.get(node.id)?.values);
    }
  });

  it("gives a child page the values of its groups", async () => {
    expect.hasAssertions();

    const levels = [{ field: planetField }, { field: "month" }];
    const measured = await measure(levels, true);
    const [top] = await read({ grouping: { levels } });
    const mars = find(top, "Mars");
    const [children] = await read({
      extras: { compareToPrevious: true, metrics: METRICS },
      grouping: { levels },
      parents: [mars.id],
    });

    expect(children?.nodes.length).toBeGreaterThan(0);

    for (const node of children?.nodes ?? []) {
      expect(node.values).toStrictEqual(measured.get(node.id)?.values);
    }
  });

  it("gives a group the grouping does not split its child tags as previews", async () => {
    expect.hasAssertions();

    const levels = [{ field: planetField }];
    const measured = await measure(levels, false);
    const [page] = await read({
      extras: { metrics: METRICS },
      grouping: { levels },
    });
    const mars = find(page, "Mars");

    expect(mars.previews).toMatchObject([
      { isPreview: true, label: "Retrograde", level: 1 },
    ]);
    expect(mars.previews).toStrictEqual(
      measured
        .get(mars.id)
        ?.children.map(({ id, isPreview, label, level, values }) => ({
          id,
          isPreview,
          label,
          level,
          values,
        })),
    );
    expect(find(page, "Moon").previews).toStrictEqual([]);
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
});
