import { beforeEach, describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { buildGroupTree } from "../../../../../../../../../testing/calendar/calendar-api/calendar-group-tree";
import { groupKey } from "../../../../../../../../../testing/calendar/calendar-builders";
import { EventPageDocument } from "../../../../../../../../graphql/generated/operations";
import {
  findFacets,
  queryApi,
  withDateRule,
} from "../../../../../../../calendar-frame/events-api.utilities";
import {
  createEventGroupFields,
  getDefaultGrouping,
} from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import type {
  EventGroupLevelInput,
  EventPageQuery,
} from "../../../../../../../../graphql/generated/operations";
import type { EventGroupNode } from "../../../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";

// Flat, so a page holds the events and not their groups.
const PAGE = { flat: true, limit: 1000, page: 1 };
const DAYS = ["2026-01-01", "2026-12-31"] as const;

/**
 * The ids the API's grouping tree test pins for the same grouping.
 */
const PINNED_GROUP_IDS = [
  "/0:tag-simple",
  "/0:tag-simple/1:tag-mars",
  "/0:tag-simple/1:tag-saturn",
  "/0:tag-simple/1:tag-venus",
  "/0:",
  "/0:/1:tag-mercury",
  "/0:/1:tag-sun",
  "/0:/1:tag-venus",
];

let facets: Awaited<ReturnType<typeof findFacets>> = [];

/**
 * The seeded events grouped by a grouping, as the mock API groups them.
 */
async function group(
  levels: readonly EventGroupLevelInput[],
): Promise<EventGroupNode[]> {
  const events = await readEvents(levels);

  return buildGroupTree(events, { facets, levels });
}

/**
 * Every id of a tree, each group before its subgroups.
 */
function listIds(nodes: readonly EventGroupNode[]): string[] {
  return nodes.flatMap((node) => [node.id, ...listIds(node.children)]);
}

/**
 * The seeded events as the API sends them.
 */
async function readEvents(
  levels: readonly EventGroupLevelInput[] = [],
): Promise<EventPageQuery["eventPage"]["nodes"]> {
  const { eventPage } = await queryApi(EventPageDocument, {
    filter: withDateRule(null, DAYS),
    grouping: { levels: [...levels] },
    page: PAGE,
    select: null,
    sort: [],
  });

  return eventPage.nodes;
}

/**
 * A tree's labels and counts, nested.
 */
function summarize(nodes: readonly EventGroupNode[]): unknown[] {
  return nodes.map((node) =>
    node.children.length === 0
      ? `${node.label} ${String(node.count)}`
      : [`${node.label} ${String(node.count)}`, summarize(node.children)],
  );
}

describe("the mock API's group tree", () => {
  beforeEach(async () => {
    serveCalendarApi();
    facets = await findFacets();
  });

  it("gives each group the id the API gives it, listing them in the API's order", async () => {
    const tree = await group([
      { field: "tag:tag-aspect" },
      { field: "tag:tag-body" },
    ]);

    expect(listIds(tree)).toStrictEqual(PINNED_GROUP_IDS);
  });

  it("nests the default grouping as the tag tree: roots, then each tag level beneath, skipping none", async () => {
    const tree = await group(
      getDefaultGrouping(createEventGroupFields(facets)),
    );

    expect(summarize(tree)).toStrictEqual([
      ["Aspect 2", [["Simple 2", [["Major 2", ["Conjunct 1", "Square 1"]]]]]],
      ["Body 6", ["Mars 2", "Mercury 1", "Saturn 1", "Sun 2", "Venus 2"]],
      ["Element 2", ["Fire 2"]],
      ["Planetary 1", [["Direction 1", ["Retrograde Period 1"]]]],
      ["Sign 3", ["Aries 2", "Transit 3"]],
    ]);
  });

  it("counts an event under two planets in each, and once above them, with the No group last", async () => {
    const tree = await group([
      { field: "tag:tag-aspect" },
      { field: "tag:tag-body" },
    ]);

    expect(summarize(tree)).toStrictEqual([
      ["Simple 2", ["Mars 2", "Saturn 1", "Venus 1"]],
      ["No Aspect 4", ["Mercury 1", "Sun 2", "Venus 1"]],
    ]);
  });

  it("gathers events with no tag in a dimension into a last group", async () => {
    const tree = await group([{ field: "tag:tag-zodiac" }]);

    expect(summarize(tree)).toStrictEqual([
      "Aries 2",
      "Transit 3",
      "No Sign 3",
    ]);
  });

  it('adds no "No" group beside a refinement, though it does for a level of its own', async () => {
    const refined = await group([
      { field: "tag:tag-aspect" },
      { field: "tag:tag-aspect", parent: "tag-simple" },
    ]);
    const alone = await group([
      { field: "tag:tag-aspect", parent: "tag-simple" },
    ]);

    expect(refined.map((node) => node.label)).not.toContain("No Simple");
    expect(alone.map((node) => node.label)).toStrictEqual([
      "Major",
      "No Simple",
    ]);
  });

  it("counts an event once in a group it is keyed to twice", async () => {
    const [first] = await readEvents([{ field: "tag:tag-aspect" }]);
    const twice = groupKey({ key: "tag-x", label: null, path: "Type / X" });

    expect(
      first === undefined
        ? []
        : summarize(
            buildGroupTree([{ ...first, groups: [[twice, twice]] }], {
              facets,
              levels: [{ field: "tag:tag-aspect" }],
            }),
          ),
    ).toStrictEqual(["tag-x 1"]);
  });
});
