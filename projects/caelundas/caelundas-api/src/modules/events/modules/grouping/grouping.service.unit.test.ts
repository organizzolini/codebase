import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";
import { createTagIndex } from "../../../../../testing/tags/tag-index";
import { GroupingExtrasService } from "../../../group-pages/modules/grouping-extras/grouping-extras.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";

import { MAXIMUM_GROUP_LEVELS } from "./grouping.constants";
import { GroupingService } from "./grouping.service";
import { GroupingLabelsService } from "./modules/grouping-labels/grouping-labels.service";
import { GroupingPeriodsService } from "./modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "./modules/grouping-tree/grouping-tree.service";

import type { EventRecord } from "../../events.types";
import type { EventGroupLevel, GroupNode } from "./grouping.types";

const naturalOrder = new NaturalOrderService();
const periods = new GroupingPeriodsService();
const service = new GroupingService(
  new GroupingLabelsService(),
  naturalOrder,
  periods,
  new GroupingTreeService(naturalOrder, periods),
);

const ROOT = "0199b1a0-0000-7000-8000-000000000002";
const PLANET = "0199b1a0-0000-7000-8000-000000000003";
const MARS = "0199b1a0-0000-7000-8000-000000000001";
const RETROGRADE = "0199b1a0-0000-7000-8000-000000000004";
const PLANET_KEY = "body_planet";
const MARS_KEY = "body_planet_mars";

/** The graph the tag levels read: Planet / Mars / Retrograde. */
const INDEX = createTagIndex([
  {
    children: [
      {
        children: [
          {
            children: [
              {
                id: RETROGRADE,
                key: "body_planet_mars_retrograde",
                name: "Retrograde",
              },
            ],
            id: MARS,
            key: MARS_KEY,
            name: "Mars",
          },
        ],
        id: PLANET,
        key: PLANET_KEY,
        name: "Planet",
      },
    ],
    id: ROOT,
    key: "body",
    name: "Body",
  },
]);

/** Two days in two months of one year, grouped by year, month and day. */
async function datedTree(): Promise<GroupNode[]> {
  const events = [
    event({ startLocalDay: "2026-03-01" }),
    event({ startLocalDay: "2026-04-01" }),
  ];
  const levels = [level("year"), level("month"), level("day")];

  service.annotate(events, levels, { index: await INDEX });

  return service.tree(events, levels, { keys: new Map(), names: new Map() });
}

/** An event carrying the tags put on it, and the fields a test sets. */
function event(
  fields: Partial<EventRecord> = {},
  ...tagIds: string[]
): EventRecord {
  return createEventRecord({
    allTagIds: new Set(tagIds),
    directTagIds: tagIds,
    id: "event",
    ...fields,
  });
}

/** A group holding the events, as the tree builds it. */
function group(events: EventRecord[]): GroupNode {
  return {
    children: [],
    count: events.length,
    events,
    hasChildren: false,
    id: "group",
    key: null,
    label: "Group",
    level: 0,
    rank: "",
  };
}

/** The keys of the event's first level once annotated. */
async function keysOf(
  subject: EventRecord,
  grouping: EventGroupLevel,
): Promise<string[]> {
  service.annotate([subject], [grouping], { index: await INDEX });

  return (subject.groups[0] ?? []).map(({ key }) => key);
}

/** One level with the optional parts defaulted. */
function level(
  field: string,
  rest: Partial<EventGroupLevel> = {},
): EventGroupLevel {
  return { field, tags: [], ...rest };
}

describe(GroupingService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(GroupingService, {
      providers: [
        GroupingLabelsService,
        GroupingPeriodsService,
        GroupingTreeService,
        NaturalOrderService,
      ],
    });

    expect(instance).toBeInstanceOf(GroupingService);
  });

  describe("annotate", () => {
    it("reads the calendar fields from the start, and the end- fields from the end", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-09",
        endLocalHour: 7,
        startLocalDay: "2026-03-01",
        startLocalHour: 9,
      });

      // 2026-03-01 is a Sunday.
      await expect(keysOf(subject, level("year"))).resolves.toStrictEqual([
        "2026",
      ]);
      await expect(keysOf(subject, level("month"))).resolves.toStrictEqual([
        "2026-03",
      ]);
      await expect(keysOf(subject, level("week"))).resolves.toStrictEqual([
        "2026-03-01",
      ]);
      await expect(keysOf(subject, level("day"))).resolves.toStrictEqual([
        "2026-03-01",
      ]);
      await expect(keysOf(subject, level("weekday"))).resolves.toStrictEqual([
        "0",
      ]);
      await expect(keysOf(subject, level("hour"))).resolves.toStrictEqual([
        "09",
      ]);
      await expect(keysOf(subject, level("end-month"))).resolves.toStrictEqual([
        "2026-04",
      ]);
      await expect(keysOf(subject, level("end-hour"))).resolves.toStrictEqual([
        "07",
      ]);
    });

    it("writes the Sunday a week starts on and the duration bucket", async () => {
      expect.hasAssertions();

      // 2026-03-04 is a Wednesday.
      const subject = event({
        durationMinutes: 90,
        startLocalDay: "2026-03-04",
      });

      await expect(keysOf(subject, level("week"))).resolves.toStrictEqual([
        "2026-03-01",
      ]);
      await expect(keysOf(subject, level("duration"))).resolves.toStrictEqual([
        "hours",
      ]);
    });

    it("answers no key for a field the calendar does not know", async () => {
      expect.hasAssertions();

      await expect(keysOf(event(), level("nonsense"))).resolves.toStrictEqual(
        [],
      );
    });

    it("reads a tag root's children by default, down to the depth asked for, emitting tag keys", async () => {
      expect.hasAssertions();

      const subject = event({}, ROOT, PLANET, MARS, RETROGRADE);

      await expect(
        keysOf(subject, level(`tag:${ROOT}`)),
      ).resolves.toStrictEqual([PLANET_KEY]);
      await expect(
        keysOf(subject, level(`tag:${ROOT}`, { depth: 2 })),
      ).resolves.toStrictEqual([MARS_KEY]);
    });

    it("reads no key for a tag the graph lacks", async () => {
      expect.hasAssertions();

      const stray = "0199b1a0-0000-7000-8000-0000000000ff";

      await expect(
        keysOf(event({}, stray), level(`tag:${ROOT}`)),
      ).resolves.toStrictEqual([]);
      await expect(
        keysOf(event({}, stray), level(`tag:${ROOT}`, { parent: PLANET })),
      ).resolves.toStrictEqual([]);
    });

    it("keeps a shallower tag only when nothing deeper was put on the event", async () => {
      expect.hasAssertions();

      await expect(
        keysOf(
          event({ directTagIds: [PLANET] }, ROOT, PLANET),
          level(`tag:${ROOT}`, { depth: 2 }),
        ),
      ).resolves.toStrictEqual([PLANET_KEY]);
      await expect(
        keysOf(
          event({ directTagIds: [MARS] }, ROOT, PLANET, MARS),
          level(`tag:${ROOT}`, { depth: 3 }),
        ),
      ).resolves.toStrictEqual([MARS_KEY]);
    });

    it("reads a tag's children with the parent named", async () => {
      expect.hasAssertions();

      await expect(
        keysOf(
          event({}, ROOT, PLANET, MARS),
          level(`tag:${ROOT}`, { parent: PLANET }),
        ),
      ).resolves.toStrictEqual([MARS_KEY]);
    });

    it("groups by the picked tags alone, dropping what is no tag id or not carried", async () => {
      expect.hasAssertions();

      await expect(
        keysOf(
          event({}, MARS),
          level(`tag:${ROOT}`, { tags: [MARS, "not-a-tag", RETROGRADE] }),
        ),
      ).resolves.toStrictEqual([MARS_KEY]);
    });

    it("annotates every event, one list of keys a level", async () => {
      expect.hasAssertions();

      const first = event({}, PLANET);
      const second = event({ startLocalDay: "2026-04-01" });

      service.annotate([first, second], [level("year"), level("month")], {
        index: await INDEX,
      });

      expect(
        first.groups.map((keys) => keys.map(({ key }) => key)),
      ).toStrictEqual([["2026"], ["2026-03"]]);
      expect(second.groups[1]?.[0]?.key).toBe("2026-04");
    });

    it("gives an event a During key for every day it covers", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });

      await expect(keysOf(subject, level("during-day"))).resolves.toStrictEqual(
        ["2026-03-30", "2026-03-31", "2026-04-01", "2026-04-02", "2026-04-03"],
      );
    });

    it("keeps During keys inside the dates asked for", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });

      service.annotate([subject], [level("during-day")], {
        dates: ["2026-04-01", "2026-04-30"],
        index: await INDEX,
      });

      expect(subject.groups[0]?.map(({ key }) => key)).toStrictEqual([
        "2026-04-01",
        "2026-04-02",
        "2026-04-03",
      ]);
    });

    it("keeps During keys up to the last date asked for", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });

      service.annotate([subject], [level("during-day")], {
        dates: ["2026-03-31", "2026-04-01"],
        index: await INDEX,
      });

      expect(subject.groups[0]?.map(({ key }) => key)).toStrictEqual([
        "2026-03-31",
        "2026-04-01",
      ]);
    });

    it("answers no During keys for an event wholly outside the dates", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });

      service.annotate([subject], [level("during-day")], {
        dates: ["2026-05-01", "2026-05-31"],
        index: await INDEX,
      });

      expect(subject.groups[0]).toStrictEqual([]);
    });

    it("lists the same days the day counts do, the end day included", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });
      const days = [
        "2026-03-30",
        "2026-03-31",
        "2026-04-01",
        "2026-04-02",
        "2026-04-03",
      ];
      const counted = new GroupingExtrasService(periods)
        .countDays(group([subject]))
        .map(({ day }) => day);

      await expect(keysOf(subject, level("during-day"))).resolves.toStrictEqual(
        days,
      );
      expect(counted).toStrictEqual(days);
    });
  });

  describe("tree", () => {
    it("groups the annotated events into a tree, a level each", async () => {
      expect.hasAssertions();

      const subject = event({ id: "a" });

      service.annotate([subject], [level("year")], { index: await INDEX });

      expect(
        service.tree([subject], [level("year")], {
          keys: new Map(),
          names: new Map(),
        })[0],
      ).toMatchObject({ count: 1, key: "2026", label: "2026" });
    });

    it("matches a refining level's parent uuid against the parent group's tag key", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const subject = event({}, ROOT, PLANET, MARS, RETROGRADE);
      const levels = [
        level(`tag:${ROOT}`),
        level(`tag:${ROOT}`, { parent: PLANET }),
      ];

      service.annotate([subject], levels, { index });

      const tree = service.tree([subject], levels, {
        keys: index.keyById,
        names: new Map([[PLANET, "Planet"]]),
      });

      expect(tree[0]?.key).toBe(PLANET_KEY);
      expect(tree[0]?.children.map(({ id, key }) => [id, key])).toStrictEqual([
        [`/0:${PLANET_KEY}/1:${MARS_KEY}`, MARS_KEY],
      ]);
    });

    it("labels same-named group keys with their disambiguated tag display names", async () => {
      expect.hasAssertions();

      const index = await createTagIndex([
        {
          children: [
            {
              children: [
                {
                  id: "0199b1a0-0000-7000-8000-000000000211",
                  key: "daily_solar_rise",
                  name: "Rise",
                },
              ],
              id: "0199b1a0-0000-7000-8000-000000000210",
              key: "daily_solar",
              name: "Solar",
            },
            {
              children: [
                {
                  id: "0199b1a0-0000-7000-8000-000000000221",
                  key: "daily_lunar_rise",
                  name: "Rise",
                },
              ],
              id: "0199b1a0-0000-7000-8000-000000000220",
              key: "daily_lunar",
              name: "Lunar",
            },
          ],
          id: "0199b1a0-0000-7000-8000-000000000200",
          key: "daily",
          name: "Daily",
        },
      ]);
      const subject = event(
        {},
        "0199b1a0-0000-7000-8000-000000000211",
        "0199b1a0-0000-7000-8000-000000000221",
      );
      const levels = [
        level("tag:0199b1a0-0000-7000-8000-000000000200", {
          tags: [
            "0199b1a0-0000-7000-8000-000000000211",
            "0199b1a0-0000-7000-8000-000000000221",
          ],
        }),
      ];

      service.annotate([subject], levels, { index });

      const tree = service.tree([subject], levels, {
        keys: index.keyById,
        names: new Map(),
      });

      expect(tree.map(({ key, label }) => [key, label])).toStrictEqual([
        ["daily_lunar_rise", "Lunar Rise"],
        ["daily_solar_rise", "Solar Rise"],
      ]);
    });
  });

  describe("locate", () => {
    it("finds a group anywhere in the tree by its id, and none for an unknown id", async () => {
      expect.hasAssertions();

      const tree = await datedTree();
      const [year] = tree;
      const [month] = year?.children ?? [];

      expect(month).toBeDefined();
      expect(service.locate(tree, month?.id ?? "")).toBe(month);
      expect(service.locate(tree, "/0:1999")).toBeUndefined();
    });
  });

  describe("level", () => {
    it("marks each node with its level and whether it has children", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      expect(tree).toMatchObject([{ hasChildren: true, level: 0 }]);
      expect(tree[0]?.children[0]).toMatchObject({
        children: [{ hasChildren: false, level: 2 }],
        hasChildren: true,
        level: 1,
      });
    });

    it("answers the top level with no parents", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      expect(service.level(tree, { depth: 1, parents: [] })).toMatchObject([
        {
          nodes: [{ children: [], hasChildren: true, id: "/0:2026", level: 0 }],
          parent: null,
        },
      ]);
    });

    it("answers one parent's children", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      expect(
        service.level(tree, { depth: 1, parents: ["/0:2026"] }),
      ).toMatchObject([
        {
          nodes: [
            {
              children: [],
              hasChildren: true,
              id: "/0:2026/1:2026-03",
              level: 1,
            },
            {
              children: [],
              hasChildren: true,
              id: "/0:2026/1:2026-04",
              level: 1,
            },
          ],
          parent: "/0:2026",
        },
      ]);
    });

    it("answers two parents at different levels, one entry each in order", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      expect(
        service.level(tree, {
          depth: 1,
          parents: ["/0:2026/1:2026-03", "/0:2026"],
        }),
      ).toMatchObject([
        {
          nodes: [
            {
              children: [],
              hasChildren: false,
              id: "/0:2026/1:2026-03/2:2026-03-01",
              level: 2,
            },
          ],
          parent: "/0:2026/1:2026-03",
        },
        {
          nodes: [
            { id: "/0:2026/1:2026-03", level: 1 },
            { id: "/0:2026/1:2026-04", level: 1 },
          ],
          parent: "/0:2026",
        },
      ]);
    });

    it("keeps every level down to the depth asked for over three levels", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      const [top] = service.level(tree, { depth: 3, parents: [] });

      expect(top?.nodes[0]?.children[0]).toMatchObject({
        children: [
          {
            children: [],
            hasChildren: false,
            id: "/0:2026/1:2026-03/2:2026-03-01",
            level: 2,
          },
        ],
        hasChildren: true,
        id: "/0:2026/1:2026-03",
        level: 1,
      });
    });

    it("cuts children below the depth, keeping hasChildren, and leaves the tree unchanged", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      expect(service.level(tree, { depth: 2, parents: [] })).toMatchObject([
        {
          nodes: [
            {
              children: [
                { children: [], hasChildren: true, level: 1 },
                { children: [], hasChildren: true, level: 1 },
              ],
            },
          ],
        },
      ]);
      expect(tree[0]?.children[0]?.children).toHaveLength(1);
    });

    it("answers no nodes for an unknown parent", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      expect(
        service.level(tree, { depth: 1, parents: ["/0:1999"] }),
      ).toStrictEqual([{ nodes: [], parent: "/0:1999" }]);
    });

    it("answers the children of a No group named by its trailing colon", async () => {
      expect.hasAssertions();

      const events = [event({ startLocalDay: "2026-03-01" })];
      const levels = [level(`tag:${ROOT}`), level("year")];

      service.annotate(events, levels, { index: await INDEX });

      const tree = service.tree(events, levels, {
        keys: new Map(),
        names: new Map(),
      });

      expect(service.level(tree, { depth: 1, parents: ["/0:"] })).toMatchObject(
        [
          {
            nodes: [{ hasChildren: false, id: "/0:/1:2026", level: 1 }],
            parent: "/0:",
          },
        ],
      );
    });
  });

  describe("parse", () => {
    it("answers no levels for no grouping and no color", () => {
      expect.hasAssertions();

      expect(service.parse(null)).toStrictEqual([]);
      expect(service.parse(undefined)).toStrictEqual([]);
    });

    it("fills the optional parts and puts the color level after the grouping", () => {
      expect.hasAssertions();

      expect(
        service.parse({
          colorBy: { depth: 2, field: `tag:${ROOT}` },
          levels: [{ field: "year" }],
        }),
      ).toStrictEqual([
        { field: "year", tags: [] },
        { depth: 2, field: `tag:${ROOT}`, tags: [] },
      ]);
    });

    it("allows up to the most levels of grouping, and one more for the color", () => {
      expect.hasAssertions();

      const most = Array.from({ length: MAXIMUM_GROUP_LEVELS }, () => ({
        field: "year",
      }));

      expect(
        service.parse({ colorBy: { field: "hour" }, levels: most }),
      ).toHaveLength(MAXIMUM_GROUP_LEVELS + 1);
      expect(() =>
        service.parse({ levels: [...most, { field: "hour" }] }),
      ).toThrow("too_big");
    });

    it("refuses a depth beyond the deepest a grouping may reach", () => {
      expect.hasAssertions();

      expect(() =>
        service.parse({ levels: [{ depth: 17, field: `tag:${ROOT}` }] }),
      ).toThrow("depth");
      expect(() =>
        service.parse({ levels: [{ depth: 0, field: `tag:${ROOT}` }] }),
      ).toThrow("depth");
    });
  });
});
