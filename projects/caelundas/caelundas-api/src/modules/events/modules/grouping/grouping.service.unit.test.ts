import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../../../testing/event-record";
import {
  createTagIndex,
  createTags,
} from "../../../../../testing/tags/tag-index";
import { FilteringService } from "../../../filtering/filtering.service";
import { EventFilterCalendarFieldsService } from "../../../filtering/modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "../../../filtering/modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../../../filtering/modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../../../filtering/modules/event-filter-values/event-filter-values.service";
import { NaturalOrderService } from "../../../tags/modules/natural-order/natural-order.service";
import { TagsService } from "../../../tags/tags.service";

import { MAXIMUM_GROUP_LEVELS } from "./grouping.constants";
import { GroupingService } from "./grouping.service";
import { GroupingPeriodsService } from "./modules/grouping-periods/grouping-periods.service";
import { GroupingTreeService } from "./modules/grouping-tree/grouping-tree.service";

import type { TagSpec } from "../../../../../testing/tags/tag-index";
import type { TagIndex } from "../../../tags/tags.types";
import type { EventRecord } from "../../events.types";
import type { EventGroupLevel } from "./grouping.types";

const naturalOrder = new NaturalOrderService();
const periods = new GroupingPeriodsService();
const service = new GroupingService(
  naturalOrder,
  periods,
  createMock<TagsService>(),
  new GroupingTreeService(naturalOrder, periods),
);

/** Builds GroupingService over a real TagIndex for sanitize tests. */
async function buildWithTags(
  roots: readonly TagSpec[],
): Promise<{ index: TagIndex; service: GroupingService }> {
  const { index, service: tags } = await createTags(roots);

  return {
    index,
    service: new GroupingService(
      naturalOrder,
      periods,
      tags,
      new GroupingTreeService(naturalOrder, periods),
    ),
  };
}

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
      mocks: [TagsService],
      providers: [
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
        new EventFilterCalendarFieldsService(
          new EventFilterTimeKeysService(values),
          values,
        ),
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
                operator: "is_any_of",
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

    it("counts a long event's days only within the dates, never walking the days outside them", async () => {
      expect.hasAssertions();

      const subject = event({
        endLocalDay: "2043-01-01",
        startLocalDay: "2026-11-20",
      });
      const listKeys = vi.spyOn(periods, "listKeys");

      service.annotate([subject], [level("during_day")], {
        dates: ["2026-12-01", "2026-12-31"],
        index: await INDEX,
      });

      const keys = subject.groups[0]?.map(({ key }) => key) ?? [];

      expect(keys).toHaveLength(31);
      expect(keys[0]).toBe("during_day_2026_12_01");
      expect(keys.at(-1)).toBe("during_day_2026_12_31");
      expect(listKeys.mock.calls.map(([, days]) => days)).toStrictEqual([
        ["2026-12-01", "2026-12-31"],
      ]);
      listKeys.mockRestore();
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

    it("gives an open edge the days the dates or the other events reach", async () => {
      expect.hasAssertions();

      const open = event({
        end: null,
        endLocalDay: "infinity",
        start: null,
        startLocalDay: "-infinity",
      });
      const closed = event({
        endLocalDay: "2026-04-02",
        startLocalDay: "2026-04-01",
      });
      const index = await INDEX;
      const keys = (
        events: Parameters<typeof service.annotate>[0],
        dates: [string, string] | null,
      ): (null | string)[] | undefined => {
        service.annotate(events, [level("during_day")], { dates, index });

        return open.groups[0]?.map(({ key }) => key);
      };

      expect(keys([open], ["2026-05-01", "2026-05-02"])).toStrictEqual([
        "during_day_2026_05_01",
        "during_day_2026_05_02",
      ]);
      expect(keys([open, closed], null)).toStrictEqual([
        "during_day_2026_04_01",
        "during_day_2026_04_02",
      ]);
      expect(keys([open], null)).toStrictEqual([]);
    });

    it("files an open edge under no period of that edge", async () => {
      expect.hasAssertions();

      const open = event({
        durationMinutes: null,
        endLocalDay: "2026-04-02",
        start: null,
        startLocalDay: "-infinity",
        startLocalHour: null,
      });

      for (const field of ["day", "weekday", "hour", "duration"]) {
        await expect(keysOf(open, level(field))).resolves.toStrictEqual([]);
      }

      await expect(keysOf(open, level("end_day"))).resolves.toStrictEqual([
        "end_day_2026_04_02",
      ]);
    });

    it("lists every covered day, the end day included", async () => {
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

      await expect(keysOf(subject, level("during_day"))).resolves.toStrictEqual(
        days.map((day) => `during_day_${day.replaceAll("-", "_")}`),
      );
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

    it("puts unmatched events for single-entry, multi-entry, and time-key levels into Other and matches them with negated is_any_of", async () => {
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
        new EventFilterCalendarFieldsService(
          new EventFilterTimeKeysService(values),
          values,
        ),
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
                operator: "is_any_of",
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

  describe("parse", () => {
    it("answers no levels for no grouping and no color", () => {
      expect.hasAssertions();

      expect(service.parse(null)).toStrictEqual([]);
      expect(service.parse(undefined)).toStrictEqual([]);
    });

    it("fills the optional parts of each grouping level", () => {
      expect.hasAssertions();

      expect(
        service.parse({
          levels: [{ field: "year" }, { depth: 2, field: `tag:${ROOT}` }],
        }),
      ).toStrictEqual([
        { field: "year", tags: [] },
        { depth: 2, field: `tag:${ROOT}`, tags: [] },
      ]);
    });

    it("allows up to the most levels of grouping and rejects more", () => {
      expect.hasAssertions();

      const most = Array.from({ length: MAXIMUM_GROUP_LEVELS }, () => ({
        field: "year",
      }));

      expect(service.parse({ levels: most })).toHaveLength(
        MAXIMUM_GROUP_LEVELS,
      );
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

  describe("sanitize", () => {
    const BLOCKED = new Set(["header"]);

    it("reads no flag when there is nothing to clean", async () => {
      expect.hasAssertions();

      const { index, service: grouped } = await buildWithTags([]);

      expect(grouped.sanitize(index, undefined)).toStrictEqual({
        levels: undefined,
      });
      expect(grouped.sanitize(index, null)).toStrictEqual({ levels: null });
    });

    it("translates tag keys to ids, keeping calendar fields, unknown keys, and groupable picks", async () => {
      expect.hasAssertions();

      const rootId = "0199b1a0-0000-7000-8000-000000000010";
      const keptId = "0199b1a0-0000-7000-8000-000000000011";
      const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
      const { index, service: grouped } = await buildWithTags([
        {
          flags: { isGroupable: false },
          id: hiddenId,
          key: "no-group",
          name: "Hidden",
        },
        {
          children: [{ id: keptId, key: "root_kept", name: "Kept" }],
          id: rootId,
          key: "root",
          name: "Root",
        },
      ]);

      expect(
        grouped.sanitize(index, [
          { field: "tag:root", parent: "root_kept" },
          { field: "tag:root", parent: "sign_zodiac_nowhere" },
          { depth: 2, field: "tag:*" },
          { field: "day" },
          {
            field: "month",
            tags: [
              "month_2026_03",
              "end_month_2026_04",
              "end-month",
              "during-day",
            ],
          },
          { field: "tag:root", tags: ["root_kept", "sign_zodiac_nowhere"] },
          { field: "tag:no-group", tags: ["root_kept"] },
        ]),
      ).toStrictEqual({
        levels: [
          { field: `tag:${rootId}`, parent: keptId },
          { field: `tag:${rootId}`, parent: "" },
          { depth: 2, field: "tag:*" },
          { field: "day" },
          {
            field: "month",
            tags: [
              "month_2026_03",
              "end_month_2026_04",
              "end-month",
              "during-day",
            ],
          },
          { field: `tag:${rootId}`, tags: [keptId, ""] },
          { field: `tag:${hiddenId}`, tags: [keptId] },
        ],
      });
    });

    it("rejects a level naming a tag the isGroupable flag keeps out, naming its key", async () => {
      expect.hasAssertions();

      const rootId = "0199b1a0-0000-7000-8000-000000000010";
      const keptId = "0199b1a0-0000-7000-8000-000000000011";
      const hiddenId = "0199b1a0-0000-7000-8000-000000000012";
      const { index, service: grouped } = await buildWithTags([
        {
          flags: { isGroupable: false },
          id: hiddenId,
          key: "no-group",
          name: "Hidden",
        },
        {
          children: [{ id: keptId, key: "root_kept", name: "Kept" }],
          id: rootId,
          key: "root",
          name: "Root",
        },
      ]);

      expect(() =>
        grouped.sanitize(index, [{ field: "tag:no-group" }]),
      ).toThrow(/no-group.*isGroupable/u);
      expect(() =>
        grouped.sanitize(index, [{ field: "tag:root", parent: "no-group" }]),
      ).toThrow(/no-group.*isGroupable/u);
      expect(() =>
        grouped.sanitize(index, [
          { field: "tag:root", tags: ["no-group", "root_kept"] },
        ]),
      ).toThrow(/no-group.*isGroupable/u);
    });

    it("resolves stored tags starting with a time prefix before checking time entries", async () => {
      expect.hasAssertions();

      const blockedSolsticeId = "0199b1a0-0000-7000-8000-000000000020";
      const allowedSolsticeId = "0199b1a0-0000-7000-8000-000000000021";
      const { index: blockedIndex, service: blockedService } =
        await buildWithTags([
          {
            flags: { isGroupable: false },
            id: blockedSolsticeId,
            key: "day_solstice",
            name: "Day Solstice",
          },
        ]);
      const { index: allowedIndex, service: allowedService } =
        await buildWithTags([
          {
            flags: { isGroupable: true },
            id: allowedSolsticeId,
            key: "day_solstice",
            name: "Day Solstice",
          },
        ]);

      expect(() =>
        blockedService.sanitize(blockedIndex, [
          { field: "tag:*", tags: ["day_solstice"] },
        ]),
      ).toThrow(/day_solstice.*isGroupable/u);
      expect(
        allowedService.sanitize(allowedIndex, [
          { field: "tag:*", tags: ["day_solstice"] },
        ]).levels,
      ).toStrictEqual([{ field: "tag:*", tags: [allowedSolsticeId] }]);
    });

    it("checks single levels and lists via keepLevel and sanitizeLevels", () => {
      expect.hasAssertions();

      expect(() =>
        service.keepLevel({ field: "tag:root", parent: "header" }, BLOCKED),
      ).toThrow(/header.*isGroupable/u);
      expect(() => service.keepLevel({ field: "tag:header" }, BLOCKED)).toThrow(
        /header.*isGroupable/u,
      );
      expect(() =>
        service.keepLevel(
          { field: "tag:root", tags: ["header", "leaf"] },
          BLOCKED,
        ),
      ).toThrow(/header.*isGroupable/u);
      expect(service.keepLevel(null, BLOCKED)).toBeUndefined();
      expect(
        service.keepLevel({ field: "tag:header", tags: ["leaf"] }, BLOCKED),
      ).toStrictEqual({ field: "tag:header", tags: ["leaf"] });
      expect(service.keepLevel({ field: "day" }, BLOCKED)).toStrictEqual({
        field: "day",
      });
      expect(
        service.keepLevel(
          { depth: 2, field: "tag:root", parent: "leaf", tags: ["leaf"] },
          BLOCKED,
        ),
      ).toStrictEqual({
        depth: 2,
        field: "tag:root",
        parent: "leaf",
        tags: ["leaf"],
      });
      expect(service.sanitizeLevels(null, BLOCKED)).toBeNull();
      expect(service.sanitizeLevels(undefined, BLOCKED)).toBeUndefined();
      expect(
        service.sanitizeLevels([{ field: "day" }], new Set()),
      ).toStrictEqual([{ field: "day" }]);
      expect(() =>
        service.sanitizeLevels(
          [{ field: "day" }, { field: "tag:root", parent: "header" }],
          BLOCKED,
        ),
      ).toThrow(/header.*isGroupable/u);
    });
  });
});
