import { beforeAll, describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../testing/calendar/calendar-api";
import {
  findEvents,
  findFacets,
} from "../../../../calendar-page/events-calendar/components/events-api/events-api.utilities";
import { formatDerivedKey } from "../event-group-model/components/event-group-labels/event-group-labels.utilities";
import {
  createEventGroupFields,
  getDefaultGrouping,
} from "../event-group-model/event-group-fields.utilities";

import { createTagRanks } from "./event-group-sort.utilities";
import {
  buildEventGroups,
  orderEventGroups,
} from "./event-group-tree.utilities";

import type {
  EventFacet,
  GroupOrder,
} from "../../../../calendar-page/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGrouping,
  EventGroupNode,
} from "../event-group-model/event-groups.types";

const WINDOW = {
  end: new Date("2027-01-01T00:00:00.000Z"),
  start: new Date("2026-01-01T00:00:00.000Z"),
};
let fields: ReturnType<typeof createEventGroupFields> = [];

/**
 * The seeded events grouped by a grouping, as the page would group them.
 */
async function group(grouping: EventGrouping): Promise<EventGroupNode[]> {
  serveCalendarApi();

  const events = await findEvents({
    grouping: {
      levels: grouping.map((level) => ({
        ...level,
        tags: [...(level.tags ?? [])],
      })),
    },
    period: WINDOW,
  });

  return buildEventGroups(events, grouping, fields);
}

/**
 * Every id of a tree, each group before its subgroups.
 */
function listIds(nodes: readonly EventGroupNode[]): string[] {
  return nodes.flatMap((node) => [node.id, ...listIds(node.children)]);
}

/**
 * The ids the API builds for the same grouping, pinned there too.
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
/**
 * An order the API could give those groups.
 */
const PINNED_GROUP_ORDER: GroupOrder[] = [
  {
    children: [
      { id: "/0:/1:tag-venus" },
      { id: "/0:/1:tag-sun" },
      { id: "/0:/1:tag-mercury" },
    ],
    id: "/0:",
  },
  {
    children: [
      { id: "/0:tag-simple/1:tag-venus" },
      { id: "/0:tag-simple/1:tag-saturn" },
      { id: "/0:tag-simple/1:tag-mars" },
    ],
    id: "/0:tag-simple",
  },
];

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

describe("event group tree", () => {
  beforeAll(async () => {
    serveCalendarApi();
    fields = createEventGroupFields(await findFacets());
  });

  describe(buildEventGroups, () => {
    it("nests the default grouping as the tag tree: roots, then each tag level beneath, skipping none", async () => {
      const tree = await group(getDefaultGrouping(fields));

      expect(summarize(tree)).toStrictEqual([
        ["Aspect 2", [["Simple 2", [["Major 2", ["Conjunct 1", "Square 1"]]]]]],
        ["Body 6", ["Mars 2", "Mercury 1", "Saturn 1", "Sun 2", "Venus 2"]],
        ["Element 2", ["Fire 2"]],
        ["Planetary 1", [["Direction 1", ["Retrograde Period 1"]]]],
        ["Sign 3", ["Aries 2", "Transit 3"]],
      ]);
    });

    it("gives each group the id the API gives it, so the API's order finds every group", async () => {
      const tree = await group([
        { field: "tag:tag-aspect" },
        { field: "tag:tag-body" },
      ]);

      // The same list the API's grouping tree test pins for the same grouping.
      expect(listIds(tree)).toStrictEqual(PINNED_GROUP_IDS);
    });

    it("is ordered by the API's order of those very ids, none falling back to built order", async () => {
      const tree = await group([
        { field: "tag:tag-aspect" },
        { field: "tag:tag-body" },
      ]);
      const ordered = orderEventGroups(tree, PINNED_GROUP_ORDER);

      expect(listIds(ordered)).toStrictEqual([
        "/0:",
        "/0:/1:tag-venus",
        "/0:/1:tag-sun",
        "/0:/1:tag-mercury",
        "/0:tag-simple",
        "/0:tag-simple/1:tag-venus",
        "/0:tag-simple/1:tag-saturn",
        "/0:tag-simple/1:tag-mars",
      ]);
    });

    it("counts an event under two planets in each, and once above them", async () => {
      const tree = await group([
        { field: "tag:tag-aspect" },
        { field: "tag:tag-body" },
      ]);

      expect(summarize(tree)).toStrictEqual([
        ["Simple 2", ["Mars 2", "Saturn 1", "Venus 1"]],
        ["No Aspect 4", ["Mercury 1", "Sun 2", "Venus 1"]],
      ]);
    });

    it("splits a second level of a root only by the tags beneath each parent", async () => {
      const tree = await group([
        { field: "tag:tag-aspect" },
        { field: "tag:tag-aspect", parent: "tag-simple" },
      ]);

      expect(summarize(tree)).toStrictEqual([
        ["Simple 2", ["Major 2"]],
        "No Aspect 4",
      ]);
    });

    it("keeps refining one parent's group a level deeper, leaving the others whole", async () => {
      const tree = await group([
        { field: "tag:tag-aspect" },
        { field: "tag:tag-aspect", parent: "tag-simple" },
        { field: "tag:tag-aspect", parent: "tag-major" },
      ]);

      expect(summarize(tree)).toStrictEqual([
        ["Simple 2", [["Major 2", ["Conjunct 1", "Square 1"]]]],
        "No Aspect 4",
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
      expect(refined[0]?.children.map((node) => node.label)).toStrictEqual([
        "Major",
      ]);
      expect(alone.map((node) => node.label)).toStrictEqual([
        "Major",
        "No Simple",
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

    it("names each group by its path and a unique id", async () => {
      const [aspect] = await group([
        { field: "tag:tag-aspect", parent: "tag-major" },
      ]);

      expect(aspect?.path).toStrictEqual(["Conjunct"]);
      expect(aspect?.id).toBe("/0:tag-conjunct");
    });

    it("puts events read without keys in a field's last group", async () => {
      serveCalendarApi();

      const events = await findEvents({ period: WINDOW });

      expect(
        summarize(
          buildEventGroups(events, [{ field: "unknown-field" }], fields),
        ),
      ).toStrictEqual(["No unknown-field 6"]);
    });

    it("counts an event once in a group it is keyed to twice", async () => {
      serveCalendarApi();

      const [first] = await findEvents({ period: WINDOW });
      const twice = { key: "tag-x", label: null, path: "Type / X" };

      expect(
        first === undefined
          ? []
          : summarize(
              buildEventGroups(
                [{ ...first, groups: [[twice, twice]] }],
                [{ field: "tag:tag-aspect" }],
                fields,
              ),
            ),
      ).toStrictEqual(["tag-x 1"]);
    });
  });

  describe(formatDerivedKey, () => {
    it.each([
      { expected: "2026", field: "year", key: "2026" },
      { expected: "Q1 2026", field: "quarter", key: "2026-Q1" },
      { expected: "March 2026", field: "month", key: "2026-03" },
      { expected: "Week of March 22, 2026", field: "week", key: "2026-03-22" },
      {
        expected: "Wednesday, March 25, 2026",
        field: "day",
        key: "2026-03-25",
      },
      { expected: "March 2026", field: "end-month", key: "2026-03" },
      { expected: "11 PM", field: "end-hour", key: "23" },
      { expected: "Wednesday", field: "weekday", key: "3" },
      { expected: "12 AM", field: "hour", key: "00" },
      { expected: "11 PM", field: "hour", key: "23" },
      { expected: "9", field: "weekday", key: "9" },
      { expected: "other", field: "other", key: "other" },
    ])(
      "writes the $field key $key as $expected",
      ({ expected, field, key }) => {
        expect(formatDerivedKey(field, key)).toBe(expected);
      },
    );
  });

  describe(orderEventGroups, () => {
    function node(id: string, children: EventGroupNode[] = []): EventGroupNode {
      return {
        children,
        count: 1,
        events: [],
        id,
        key: id,
        label: id,
        level: 0,
        path: [id],
      };
    }

    const ids = (nodes: readonly EventGroupNode[]): string[] =>
      nodes.map((current) => current.id);
    const nodes = (): EventGroupNode[] => [
      node("/0:mars", [node("/0:mars/1:b"), node("/0:mars/1:a")]),
      node("/0:venus"),
      node("/0:moon"),
    ];

    it("leaves the groups as built when the API gave no order", () => {
      expect(ids(orderEventGroups(nodes(), undefined))).toStrictEqual([
        "/0:mars",
        "/0:venus",
        "/0:moon",
      ]);
      expect(ids(orderEventGroups(nodes(), null))).toStrictEqual([
        "/0:mars",
        "/0:venus",
        "/0:moon",
      ]);
    });

    it("orders every level as the API listed its groups", () => {
      const [mars, ...rest] = orderEventGroups(nodes(), [
        { id: "/0:venus" },
        {
          children: [{ id: "/0:mars/1:a" }, { id: "/0:mars/1:b" }],
          id: "/0:mars",
        },
        { id: "/0:moon" },
      ]).toReversed();

      expect(ids(rest.toReversed())).toStrictEqual(["/0:venus", "/0:mars"]);
      expect(mars?.id).toBe("/0:moon");
      expect(
        ids(
          orderEventGroups(nodes(), [
            { id: "/0:venus" },
            {
              children: [{ id: "/0:mars/1:a" }, { id: "/0:mars/1:b" }],
              id: "/0:mars",
            },
          ])[1]?.children ?? [],
        ),
      ).toStrictEqual(["/0:mars/1:a", "/0:mars/1:b"]);
    });

    it("puts a group the API did not list last, keeping built order among those", () => {
      expect(ids(orderEventGroups(nodes(), [{ id: "/0:moon" }]))).toStrictEqual(
        ["/0:moon", "/0:mars", "/0:venus"],
      );
    });
  });

  describe(createTagRanks, () => {
    const facets: EventFacet[] = [
      {
        id: "aspect",
        name: "Aspect",
        values: [
          { count: 2, depth: 1, id: "simple", name: "Simple", path: "Simple" },
          {
            count: 1,
            depth: 2,
            id: "major",
            name: "Major",
            path: "Simple / Major",
          },
        ],
      },
      {
        id: "body",
        name: "Body",
        values: [{ count: 1, depth: 1, id: "sun", name: "Sun", path: "Sun" }],
      },
    ];

    it("ranks every tag by its place in tree order across the roots", () => {
      const { ranks } = createTagRanks(facets);

      expect([...ranks.entries()]).toStrictEqual([
        ["simple", 0],
        ["major", 1],
        ["sun", 2],
      ]);
    });

    it("gives each root's field and each tag the path its children sit beneath", () => {
      const { prefixes } = createTagRanks(facets);

      expect(prefixes.get("tag:aspect")).toBe("Aspect / ");
      expect(prefixes.get("simple")).toBe("Aspect / Simple / ");
      expect(prefixes.get("sun")).toBe("Body / Sun / ");
    });
  });
});
