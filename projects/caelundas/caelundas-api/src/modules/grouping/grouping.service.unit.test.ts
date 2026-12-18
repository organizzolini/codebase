import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../testing/event-record";
import { createTagIndex } from "../../../testing/tags/tag-index";
import { FilteringService } from "../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterNumbersService } from "../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../filtering/modules/event-filter-values/event-filter-values.service";
import { GroupingExtrasService } from "../group-pages/modules/grouping-extras/grouping-extras.service";
import { NaturalOrderService } from "../tags/modules/natural-order/natural-order.service";

import { MAXIMUM_GROUP_LEVELS } from "./grouping.constants";
import { GroupingService } from "./grouping.service";
import { GroupingLabelsService } from "./modules/grouping-labels/grouping-labels.service";
import { GroupingPeriodsService } from "./modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "./modules/grouping-tree/grouping-tree.service";

import type { EventRecord } from "../events/events.types";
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

  return service.tree(events, levels);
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
        "year_2026",
      ]);
      await expect(keysOf(subject, level("month"))).resolves.toStrictEqual([
        "month_2026_03",
      ]);
      await expect(keysOf(subject, level("week"))).resolves.toStrictEqual([
        "week_2026_03_01",
      ]);
      await expect(keysOf(subject, level("day"))).resolves.toStrictEqual([
        "day_2026_03_01",
      ]);
      await expect(keysOf(subject, level("weekday"))).resolves.toStrictEqual([
        "weekday_0",
      ]);
      await expect(keysOf(subject, level("hour"))).resolves.toStrictEqual([
        "hour_09",
      ]);
      await expect(keysOf(subject, level("end_month"))).resolves.toStrictEqual([
        "end_month_2026_04",
      ]);
      await expect(keysOf(subject, level("end-month"))).resolves.toStrictEqual([
        "end_month_2026_04",
      ]);
      await expect(keysOf(subject, level("end_hour"))).resolves.toStrictEqual([
        "end_hour_07",
      ]);
      await expect(keysOf(subject, level("end-hour"))).resolves.toStrictEqual([
        "end_hour_07",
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
        "week_2026_03_01",
      ]);
      await expect(keysOf(subject, level("duration"))).resolves.toStrictEqual([
        "duration_hours",
      ]);
    });

    it("groups by explicit time-key picks and round-trips every emitted group key through filtering", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const values = new EventFilterValuesService();
      const filtering = new FilteringService(
        new EventFilterCalendarFieldsService(values),
        new EventFilterNumbersService(values),
        values,
      );
      const lateMarch = event({
        endLocalDay: "2026-04-02",
        id: "late-march",
        startLocalDay: "2026-03-31",
      });
      const earlyMarch = event({
        endLocalDay: "2026-03-02",
        id: "early-march",
        startLocalDay: "2026-02-28",
      });
      const midMarch = event({
        endLocalDay: "2026-03-15",
        id: "mid-march",
        startLocalDay: "2026-03-15",
      });
      const events = [lateMarch, earlyMarch, midMarch];

      service.annotate(events, [level("month")], { index });

      const tree = service.tree(events, [level("month")]);

      expect(tree.map(({ key }) => key)).toStrictEqual([
        "month_2026_02",
        "month_2026_03",
      ]);

      for (const node of tree) {
        const predicate = filtering.compile(
          {
            combinator: "and",
            groups: [],
            rules: [
              {
                negated: false,
                operator: "has_any_of",
                path: [],
                values: [node.key ?? ""],
              },
            ],
          },
          index,
        );

        expect(
          events
            .filter((candidate) => predicate?.(candidate) === true)
            .map(({ id }) => id),
        ).toStrictEqual(node.events.map(({ id }) => id));
      }

      await expect(
        keysOf(lateMarch, level("month", { tags: ["month_2026_03"] })),
      ).resolves.toStrictEqual(["month_2026_03"]);
      await expect(
        keysOf(earlyMarch, level("month", { tags: ["month_2026_03"] })),
      ).resolves.toStrictEqual([]);
      await expect(
        keysOf(lateMarch, level("", { tags: ["month", "not-a-time-key"] })),
      ).resolves.toStrictEqual(["month_2026_03"]);
      await expect(
        keysOf(
          event({ startLocalDay: "2026-03-31" }, MARS),
          level("tag:*", { tags: [MARS, "month_2026_03"] }),
        ),
      ).resolves.toStrictEqual([MARS_KEY, "month_2026_03"]);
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
      ).toStrictEqual([["year_2026"], ["month_2026_03"]]);
      expect(second.groups[1]?.[0]?.key).toBe("month_2026_04");
    });

    it("gives an event a During key for every day it covers", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });

      await expect(keysOf(subject, level("during_day"))).resolves.toStrictEqual(
        [
          "during_day_2026_03_30",
          "during_day_2026_03_31",
          "during_day_2026_04_01",
          "during_day_2026_04_02",
          "during_day_2026_04_03",
        ],
      );
      await expect(keysOf(subject, level("during-day"))).resolves.toStrictEqual(
        [
          "during_day_2026_03_30",
          "during_day_2026_03_31",
          "during_day_2026_04_01",
          "during_day_2026_04_02",
          "during_day_2026_04_03",
        ],
      );
    });

    it("keeps During keys inside the dates asked for", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });

      service.annotate([subject], [level("during_day")], {
        dates: ["2026-04-01", "2026-04-30"],
        index: await INDEX,
      });

      expect(subject.groups[0]?.map(({ key }) => key)).toStrictEqual([
        "during_day_2026_04_01",
        "during_day_2026_04_02",
        "during_day_2026_04_03",
      ]);
    });

    it("keeps During keys up to the last date asked for", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });

      service.annotate([subject], [level("during_day")], {
        dates: ["2026-03-31", "2026-04-01"],
        index: await INDEX,
      });

      expect(subject.groups[0]?.map(({ key }) => key)).toStrictEqual([
        "during_day_2026_03_31",
        "during_day_2026_04_01",
      ]);
    });

    it("answers no During keys for an event wholly outside the dates", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2026-04-03",
        startLocalDay: "2026-03-30",
      });

      service.annotate([subject], [level("during_day")], {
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

      await expect(keysOf(subject, level("during_day"))).resolves.toStrictEqual(
        days.map((day) => `during_day_${day.replaceAll("-", "_")}`),
      );
      expect(counted).toStrictEqual(days);
    });
  });

  describe("tree", () => {
    it("groups the annotated events into a tree, a level each", async () => {
      expect.hasAssertions();

      const subject = event({ id: "a" });

      service.annotate([subject], [level("year")], { index: await INDEX });

      expect(service.tree([subject], [level("year")])[0]).toMatchObject({
        count: 1,
        key: "year_2026",
        label: "2026",
      });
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

      const tree = service.tree([subject], levels, index.keyById);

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

      const tree = service.tree([subject], levels, index.keyById);

      expect(tree.map(({ key, label }) => [key, label])).toStrictEqual([
        ["daily_lunar_rise", "Lunar Rise"],
        ["daily_solar_rise", "Solar Rise"],
      ]);
    });

    it("puts unmatched events for single-entry, multi-entry, and time-key levels into Other and matches them with negated has_any_of", async () => {
      expect.hasAssertions();

      const bodyId = "0199b1a0-0000-7000-8000-000000000010";
      const planetId = "0199b1a0-0000-7000-8000-000000000011";
      const marsId = "0199b1a0-0000-7000-8000-000000000012";
      const venusId = "0199b1a0-0000-7000-8000-000000000013";
      const jupiterId = "0199b1a0-0000-7000-8000-000000000014";
      const luminaryId = "0199b1a0-0000-7000-8000-000000000015";
      const moonId = "0199b1a0-0000-7000-8000-000000000016";
      const bodyIndex = await createTagIndex([
        {
          children: [
            {
              children: [
                { id: marsId, key: "body_planet_mars", name: "Mars" },
                { id: venusId, key: "body_planet_venus", name: "Venus" },
                { id: jupiterId, key: "body_planet_jupiter", name: "Jupiter" },
              ],
              id: planetId,
              key: "body_planet",
              name: "Planet",
            },
            {
              children: [
                { id: moonId, key: "body_luminary_moon", name: "Moon" },
              ],
              id: luminaryId,
              key: "body_luminary",
              name: "Luminary",
            },
          ],
          id: bodyId,
          key: "body",
          name: "Body",
        },
      ]);
      const values = new EventFilterValuesService();
      const filtering = new FilteringService(
        new EventFilterCalendarFieldsService(values),
        new EventFilterNumbersService(values),
        values,
      );
      const marsEvent = createEventRecord({
        allTagIds: new Set([bodyId, marsId, planetId]),
        directTagIds: [marsId],
        id: "mars-event",
        startLocalDay: "2026-03-10",
      });
      const venusEvent = createEventRecord({
        allTagIds: new Set([bodyId, planetId, venusId]),
        directTagIds: [venusId],
        id: "venus-event",
        startLocalDay: "2026-04-10",
      });
      const jupiterEvent = createEventRecord({
        allTagIds: new Set([bodyId, jupiterId, planetId]),
        directTagIds: [jupiterId],
        id: "jupiter-event",
        startLocalDay: "2026-05-10",
      });
      const moonEvent = createEventRecord({
        allTagIds: new Set([bodyId, luminaryId, moonId]),
        directTagIds: [moonId],
        id: "moon-event",
        startLocalDay: "2026-05-15",
      });
      const filterIds = (
        events: readonly EventRecord[],
        path: string[],
        ruleValues: string[],
      ): string[] => {
        const predicate = filtering.compile(
          {
            combinator: "and",
            groups: [],
            rules: [
              {
                negated: true,
                operator: "has_any_of",
                path,
                values: ruleValues,
              },
            ],
          },
          bodyIndex,
        );

        return events
          .filter((candidate) => predicate?.(candidate) === true)
          .map(({ id }) => id);
      };

      const parentPlanetLevel = [level(`tag:${bodyId}`, { parent: planetId })];
      const marsAndMoon = [marsEvent, moonEvent];

      service.annotate(marsAndMoon, parentPlanetLevel, { index: bodyIndex });

      const parentPlanetAndOther = service.tree(marsAndMoon, parentPlanetLevel);

      expect(
        parentPlanetAndOther.map(({ key, label }) => [key, label]),
      ).toStrictEqual([
        ["body_planet_mars", "Mars"],
        [null, "Other"],
      ]);
      expect(parentPlanetAndOther[1]?.events.map(({ id }) => id)).toStrictEqual(
        ["moon-event"],
      );
      expect(filterIds(marsAndMoon, [], ["body_planet"])).toStrictEqual([
        "moon-event",
      ]);
      expect(
        filterIds(marsAndMoon, ["tag:body"], ["body_planet"]),
      ).toStrictEqual(["moon-event"]);

      const planetsOnly = [marsEvent, venusEvent];

      service.annotate(planetsOnly, parentPlanetLevel, { index: bodyIndex });

      const noOtherUnderParent = service.tree(planetsOnly, parentPlanetLevel);

      expect(
        noOtherUnderParent.map(({ key, label }) => [key, label]),
      ).toStrictEqual([
        ["body_planet_mars", "Mars"],
        ["body_planet_venus", "Venus"],
      ]);

      const planetLevel = [level(`tag:${bodyId}`, { tags: [planetId] })];

      service.annotate(marsAndMoon, planetLevel, { index: bodyIndex });

      const planetAndOther = service.tree(marsAndMoon, planetLevel);

      expect(
        planetAndOther.map(({ key, label }) => [key, label]),
      ).toStrictEqual([
        ["body_planet", "Planet"],
        [null, "Other"],
      ]);
      expect(planetAndOther[1]?.events.map(({ id }) => id)).toStrictEqual([
        "moon-event",
      ]);

      service.annotate(planetsOnly, planetLevel, { index: bodyIndex });

      const noOther = service.tree(planetsOnly, planetLevel);

      expect(noOther.map(({ key, label }) => [key, label])).toStrictEqual([
        ["body_planet", "Planet"],
      ]);

      const marsVenusLevel = [
        level(`tag:${bodyId}`, { tags: [marsId, venusId] }),
      ];
      const threePlanets = [marsEvent, venusEvent, jupiterEvent];

      service.annotate(threePlanets, marsVenusLevel, { index: bodyIndex });

      const marsVenusTree = service.tree(threePlanets, marsVenusLevel);

      expect(marsVenusTree.map(({ key, label }) => [key, label])).toStrictEqual(
        [
          ["body_planet_mars", "Mars"],
          ["body_planet_venus", "Venus"],
          [null, "Other"],
        ],
      );
      expect(marsVenusTree[2]?.events.map(({ id }) => id)).toStrictEqual([
        "jupiter-event",
      ]);
      expect(
        filterIds(threePlanets, [], ["body_planet_mars", "body_planet_venus"]),
      ).toStrictEqual(["jupiter-event"]);

      const monthLevel = [
        level("month", { tags: ["month_2026_03", "month_2026_04"] }),
      ];

      service.annotate(threePlanets, monthLevel, { index: bodyIndex });

      const monthTree = service.tree(threePlanets, monthLevel);

      expect(monthTree.map(({ key, label }) => [key, label])).toStrictEqual([
        ["month_2026_03", "March 2026"],
        ["month_2026_04", "April 2026"],
        [null, "Other"],
      ]);
      expect(monthTree[2]?.events.map(({ id }) => id)).toStrictEqual([
        "jupiter-event",
      ]);
      expect(
        filterIds(threePlanets, [], ["month_2026_03", "month_2026_04"]),
      ).toStrictEqual(["jupiter-event"]);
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
          nodes: [
            { children: [], hasChildren: true, id: "/0:year_2026", level: 0 },
          ],
          parent: null,
        },
      ]);
    });

    it("answers one parent's children", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      expect(
        service.level(tree, { depth: 1, parents: ["/0:year_2026"] }),
      ).toMatchObject([
        {
          nodes: [
            {
              children: [],
              hasChildren: true,
              id: "/0:year_2026/1:month_2026_03",
              level: 1,
            },
            {
              children: [],
              hasChildren: true,
              id: "/0:year_2026/1:month_2026_04",
              level: 1,
            },
          ],
          parent: "/0:year_2026",
        },
      ]);
    });

    it("answers two parents at different levels, one entry each in order", async () => {
      expect.hasAssertions();

      const tree = await datedTree();

      expect(
        service.level(tree, {
          depth: 1,
          parents: ["/0:year_2026/1:month_2026_03", "/0:year_2026"],
        }),
      ).toMatchObject([
        {
          nodes: [
            {
              children: [],
              hasChildren: false,
              id: "/0:year_2026/1:month_2026_03/2:day_2026_03_01",
              level: 2,
            },
          ],
          parent: "/0:year_2026/1:month_2026_03",
        },
        {
          nodes: [
            { id: "/0:year_2026/1:month_2026_03", level: 1 },
            { id: "/0:year_2026/1:month_2026_04", level: 1 },
          ],
          parent: "/0:year_2026",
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
            id: "/0:year_2026/1:month_2026_03/2:day_2026_03_01",
            level: 2,
          },
        ],
        hasChildren: true,
        id: "/0:year_2026/1:month_2026_03",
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
        service.level(tree, { depth: 1, parents: ["/0:year_1999"] }),
      ).toStrictEqual([{ nodes: [], parent: "/0:year_1999" }]);
    });

    it("answers the children of an Other group named by its trailing colon", async () => {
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
            nodes: [{ hasChildren: false, id: "/0:/1:year_2026", level: 1 }],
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
