import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { Tag } from "@codebase/caelundas-db";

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
} from "../../../testing/events-application";
import { tagRepository } from "../../../testing/tags/tag-repository";

import type {
  DateFilter,
  EventsApplication,
  FilterTags,
} from "../../../testing/events-application";

/** One group key as the events query returns it. */
interface GroupKey {
  key: string;
  label: null | string;
  path: null | string;
}

/** A grouping level variable, as a client writes it. */
interface LevelVariable {
  depth?: number;
  field: string;
  tags?: string[];
}

const MARS_RETROGRADE = "Mars Retrograde";
const MOON_CONJUNCT_MARS = "Moon Conjunct Mars";
const SUN_ENTERS_ARIES = "Sun Enters Aries";
const EQUINOX_WATCH = "Equinox Watch";
const WORK_WEEK = "Work Week";

/**
 * Sends the events query with a grouping over HTTP to the events module on a
 * Postgres built by the real migration, reading each event's group keys from
 * a seeded fixture.
 */
describe("events grouping end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let base: Record<string, Tag>;
  let tags: FilterTags;

  /** A tag the base fixture seeded, by name. */
  function tagOf(name: string): Tag {
    const tag = base[name];

    if (tag === undefined) {
      throw new Error(`The fixture seeds no tag ${name}`);
    }

    return tag;
  }

  /** The key of a tag the base fixture seeded. */
  function keyOf(name: string): string {
    return tagOf(name).key;
  }

  /** The group keys of every event, by name, one list per level. */
  async function group(
    grouping: LevelVariable[] | null,
    options: {
      colorBy?: LevelVariable;
      filter?: unknown;
      span?: DateFilter;
    } = {},
  ): Promise<Record<string, GroupKey[][]>> {
    const body = await application.query(
      `query Events(
        $filter: EventFilterGroupInput
        $grouping: EventGroupingInput
      ) {
        events(filter: $filter, grouping: $grouping) {
          name
          groups { key label path }
        }
      }`,
      {
        filter: options.span ?? inMarch(options.filter),
        grouping:
          grouping === null
            ? null
            : { colorBy: options.colorBy ?? null, levels: grouping },
      },
    );

    expect(body.errors).toBeUndefined();

    const { events } = (body.data ?? {}) as {
      events: { groups: GroupKey[][]; name: string }[];
    };

    return Object.fromEntries(events.map(({ groups, name }) => [name, groups]));
  }

  /** The keys of each level, sorted, for comparing without the order. */
  function keysOf(levels: GroupKey[][] | undefined): string[][] {
    return (levels ?? []).map((keys) => keys.map(({ key }) => key).toSorted());
  }

  /** Reads one derived field of every event as its single key. */
  async function derive(field: string): Promise<Record<string, string>> {
    const grouped = await group([{ field }]);

    return Object.fromEntries(
      Object.entries(grouped).map(([name, [keys]]) => [
        name,
        keys?.at(0)?.key ?? "",
      ]),
    );
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    base = await seedEvents(application.database);
    tags = await seedFilterTags(application.database);

    // A Monday to Friday event in April, outside the March the other tests read.
    await insertCalendarEvent(application.database, {
      end: "2026-04-10T21:00:00.000Z",
      name: WORK_WEEK,
      start: "2026-04-06T13:00:00.000Z",
      tags: [],
    });

    const repository = tagRepository(application.database.dataSource);
    const bodyPlanet = await repository.save(
      repository.create({
        name: "Planet",
        parent: tags.body,
        slug: "planet",
      }),
    );
    const bodyVenus = await repository.save(
      repository.create({
        name: "Venus",
        parent: bodyPlanet,
        slug: "venus",
      }),
    );

    // Give Moon Conjunct Mars a second planet, so it falls under both, and Equinox Watch Venus under Body.
    await tagCalendarEvent(application.database, MOON_CONJUNCT_MARS, [
      tagOf("mars"),
    ]);
    await tagCalendarEvent(application.database, EQUINOX_WATCH, [bodyVenus]);
    await refreshTagViews(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("returns no groups for a query that asks for none", async () => {
    expect.hasAssertions();

    const withoutGrouping = await group(null);
    const empty = await group([]);

    expect(Object.keys(withoutGrouping)).toHaveLength(4);
    expect(Object.values(withoutGrouping).every((g) => g.length === 0)).toBe(
      true,
    );
    expect(Object.values(empty).every((g) => g.length === 0)).toBe(true);
  });

  describe("derived fields", () => {
    it("reads the year and month in each event's own zone", async () => {
      expect.hasAssertions();

      await expect(derive("year")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "year_2026",
        [MARS_RETROGRADE]: "year_2026",
        [MOON_CONJUNCT_MARS]: "year_2026",
        [SUN_ENTERS_ARIES]: "year_2026",
      });
      await expect(derive("month")).resolves.toMatchObject({
        [MARS_RETROGRADE]: "month_2026_03",
      });
    });

    it("reads the day an event starts on where it was observed, not in UTC", async () => {
      expect.hasAssertions();

      // 03:30 UTC on the 5th is still the evening of the 4th in New York.
      await expect(derive("day")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "day_2026_03_20",
        [MARS_RETROGRADE]: "day_2026_03_04",
        [MOON_CONJUNCT_MARS]: "day_2026_03_10",
        [SUN_ENTERS_ARIES]: "day_2026_03_20",
      });
    });

    it("reads the Sunday a week starts on", async () => {
      expect.hasAssertions();

      await expect(derive("week")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "week_2026_03_15",
        [MARS_RETROGRADE]: "week_2026_03_01",
        [MOON_CONJUNCT_MARS]: "week_2026_03_08",
        [SUN_ENTERS_ARIES]: "week_2026_03_15",
      });
    });

    it("reads the weekday from Sunday as 0 and the hour as two digits", async () => {
      expect.hasAssertions();

      await expect(derive("weekday")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "weekday_5",
        [MARS_RETROGRADE]: "weekday_3",
        [MOON_CONJUNCT_MARS]: "weekday_2",
        [SUN_ENTERS_ARIES]: "weekday_5",
      });
      await expect(derive("hour")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "hour_22",
        [MARS_RETROGRADE]: "hour_22",
        [MOON_CONJUNCT_MARS]: "hour_08",
        [SUN_ENTERS_ARIES]: "hour_05",
      });
    });

    it("puts an event under every day it covers for a During field, in the dates asked for", async () => {
      expect.hasAssertions();

      const grouped = await group([{ field: "during_day" }], {
        span: dateFilter("2026-04-01", "2026-04-30"),
      });
      const clipped = await group([{ field: "during-day" }], {
        span: dateFilter("2026-04-08", "2026-04-30"),
      });

      expect(keysOf(grouped[WORK_WEEK])).toStrictEqual([
        [
          "during_day_2026_04_06",
          "during_day_2026_04_07",
          "during_day_2026_04_08",
          "during_day_2026_04_09",
          "during_day_2026_04_10",
        ],
      ]);
      expect(keysOf(clipped[WORK_WEEK])).toStrictEqual([
        [
          "during_day_2026_04_08",
          "during_day_2026_04_09",
          "during_day_2026_04_10",
        ],
      ]);
    });

    it("reads the end day, week and month where the event was observed", async () => {
      expect.hasAssertions();

      // Mars Retrograde starts at 22:30 on the 4th in New York and ends at
      // midnight, the 5th; Equinox Watch ends at midnight, the 21st, in London.
      await expect(derive("end_day")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "end_day_2026_03_21",
        [MARS_RETROGRADE]: "end_day_2026_03_05",
        [MOON_CONJUNCT_MARS]: "end_day_2026_03_10",
        [SUN_ENTERS_ARIES]: "end_day_2026_03_20",
      });
      await expect(derive("end_week")).resolves.toMatchObject({
        [EQUINOX_WATCH]: "end_week_2026_03_15",
        [MARS_RETROGRADE]: "end_week_2026_03_01",
      });
      await expect(derive("end-month")).resolves.toMatchObject({
        [MARS_RETROGRADE]: "end_month_2026_03",
      });
    });

    it("reads the end weekday and hour, an instant's end being its start", async () => {
      expect.hasAssertions();

      await expect(derive("end_weekday")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "end_weekday_6",
        [MARS_RETROGRADE]: "end_weekday_4",
        [MOON_CONJUNCT_MARS]: "end_weekday_2",
        [SUN_ENTERS_ARIES]: "end_weekday_5",
      });
      await expect(derive("end_hour")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "end_hour_00",
        [MARS_RETROGRADE]: "end_hour_00",
        [MOON_CONJUNCT_MARS]: "end_hour_08",
        [SUN_ENTERS_ARIES]: "end_hour_05",
      });
    });

    it("reads the duration bucket", async () => {
      expect.hasAssertions();

      await expect(derive("duration")).resolves.toStrictEqual({
        [EQUINOX_WATCH]: "duration_hours",
        [MARS_RETROGRADE]: "duration_hours",
        [MOON_CONJUNCT_MARS]: "duration_instant",
        [SUN_ENTERS_ARIES]: "duration_instant",
      });
    });

    it("answers each derived key with no label or path, which the client writes", async () => {
      expect.hasAssertions();

      const grouped = await group([{ field: "year" }]);

      expect(grouped[MARS_RETROGRADE]).toStrictEqual([
        [{ key: "year_2026", label: null, path: null }],
      ]);
    });
  });

  describe("tag roots", () => {
    it("groups by tag:body with tags [body_planet_venus], returning a group with key body_planet_venus and events naming it", async () => {
      expect.hasAssertions();

      const grouping = {
        levels: [{ field: "tag:body", tags: ["body_planet_venus"] }],
      };
      const body = await application.query(
        `query BodyVenus($filter: EventFilterGroupInput!, $grouping: EventGroupingInput) {
          eventGroupPages(filter: $filter, grouping: $grouping) {
            nodes { id key label count }
          }
          events(filter: $filter, grouping: $grouping) {
            name
            groups { key label path }
          }
        }`,
        { filter: MARCH_FILTER, grouping },
      );

      expect(body.errors).toBeUndefined();

      const data = (body.data ?? {}) as {
        eventGroupPages: {
          nodes: {
            count: number;
            id: string;
            key: null | string;
            label: string;
          }[];
        }[];
        events: { groups: GroupKey[][]; name: string }[];
      };

      expect(data.eventGroupPages[0]?.nodes).toStrictEqual([
        {
          count: 1,
          id: "/0:body_planet_venus",
          key: "body_planet_venus",
          label: "Venus",
        },
        {
          count: 3,
          id: "/0:",
          key: null,
          label: "Other",
        },
      ]);
      expect(
        data.events.find(({ name }) => name === EQUINOX_WATCH)?.groups,
      ).toStrictEqual([
        [
          {
            key: "body_planet_venus",
            label: "Venus",
            path: "Body / Planet / Venus",
          },
        ],
      ]);

      const otherBody = await application.query(
        `query OtherBody($filter: EventFilterGroupInput!) {
          events(filter: $filter) { name }
        }`,
        {
          filter: inMarch({
            combinator: "AND",
            rules: [
              {
                filterOperator: "HAS_ANY_OF",
                negated: true,
                path: [],
                values: ["body_planet_venus"],
              },
            ],
          }),
        },
      );

      expect(otherBody.errors).toBeUndefined();
      expect(
        (otherBody.data as { events: { name: string }[] }).events.map(
          ({ name }) => name,
        ),
      ).toStrictEqual([MARS_RETROGRADE, MOON_CONJUNCT_MARS, SUN_ENTERS_ARIES]);
    });

    it("ignores an unknown key sign_zodiac_nowhere in a grouping", async () => {
      expect.hasAssertions();

      const withUnknown = await group([
        {
          field: "tag:body",
          tags: ["body_planet_venus", "sign_zodiac_nowhere"],
        },
      ]);
      const onlyUnknown = await group([
        { field: "tag:body", tags: ["sign_zodiac_nowhere"] },
      ]);

      expect(keysOf(withUnknown[EQUINOX_WATCH])).toStrictEqual([
        ["body_planet_venus"],
      ]);
      expect(
        Object.values(onlyUnknown).every(([keys]) => keys?.length === 0),
      ).toBe(true);
    });

    it("groups by a root's children, an event with two planets under both", async () => {
      expect.hasAssertions();

      const { moon } = tags;
      const mars = tagOf("mars");
      const grouped = await group([{ field: `tag:${tags.planet.key}` }]);

      expect(keysOf(grouped[MOON_CONJUNCT_MARS])).toStrictEqual([
        [mars.key, moon.key].toSorted(),
      ]);
      expect(keysOf(grouped[MARS_RETROGRADE])).toStrictEqual([[mars.key]]);
    });

    it("names each tag and its path from the root down", async () => {
      expect.hasAssertions();

      const grouped = await group([{ field: `tag:${tags.planet.key}` }]);

      expect(grouped[MARS_RETROGRADE]).toStrictEqual([
        [{ key: keyOf("mars"), label: "Mars", path: "Planet / Mars" }],
      ]);
    });

    it("counts each group by the distinct events under it", async () => {
      expect.hasAssertions();

      const grouped = await group([{ field: `tag:${tags.planet.key}` }]);
      const counts = new Map<string, Set<string>>();

      for (const [name, [keys = []]] of Object.entries(grouped)) {
        for (const { label } of keys) {
          counts.set(
            label ?? "",
            (counts.get(label ?? "") ?? new Set()).add(name),
          );
        }
      }

      expect(counts.get("Mars")).toStrictEqual(
        new Set([MARS_RETROGRADE, MOON_CONJUNCT_MARS]),
      );
      expect(counts.get("Planet Moon")).toStrictEqual(
        new Set([MOON_CONJUNCT_MARS]),
      );
    });

    it("gathers an event with no tag in the root under no group, for the client's last 'Other' group", async () => {
      expect.hasAssertions();

      const grouped = await group([{ field: `tag:${tags.planet.key}` }]);

      expect(grouped[SUN_ENTERS_ARIES]).toStrictEqual([[]]);
      expect(grouped[EQUINOX_WATCH]).toStrictEqual([[]]);
    });

    it("goes down to the depth asked for, a tag that ends above it standing for itself", async () => {
      expect.hasAssertions();

      const root = `tag:${tags.planet.key}`;
      const deeper = await group([{ depth: 2, field: root }]);
      const deepest = await group([{ depth: 5, field: root }]);

      expect(keysOf(deeper[MARS_RETROGRADE])).toStrictEqual([
        [keyOf("retrograde")],
      ]);
      expect(keysOf(deeper[MOON_CONJUNCT_MARS])).toStrictEqual([
        [keyOf("mars"), tags.moon.key].toSorted(),
      ]);
      expect(keysOf(deepest[MARS_RETROGRADE])).toStrictEqual([
        [keyOf("retrograde")],
      ]);
    });

    it("groups by the picked tags, each finding everything beneath it", async () => {
      expect.hasAssertions();

      const mars = tagOf("mars");
      const grouped = await group([
        { field: `tag:${tags.planet.key}`, tags: [mars.key, tags.moon.key] },
      ]);

      expect(keysOf(grouped[MARS_RETROGRADE])).toStrictEqual([[mars.key]]);
      expect(keysOf(grouped[SUN_ENTERS_ARIES])).toStrictEqual([[]]);

      const planet = await group([
        { field: `tag:${tags.planet.key}`, tags: [tags.planet.key] },
      ]);

      expect(keysOf(planet[MARS_RETROGRADE])).toStrictEqual([
        [tags.planet.key],
      ]);
    });

    it("treats a root or pick that is no tag as a tag the data lacks", async () => {
      expect.hasAssertions();

      const noRoot = await group([{ field: "tag:no-such-root" }]);
      const noPick = await group([
        { field: `tag:${tags.planet.key}`, tags: ["no-such-tag"] },
      ]);

      expect(Object.values(noRoot).every(([keys]) => keys?.length === 0)).toBe(
        true,
      );
      expect(Object.values(noPick).every(([keys]) => keys?.length === 0)).toBe(
        true,
      );
    });
  });

  describe("levels", () => {
    it("returns one list per level, in order, and the color level last", async () => {
      expect.hasAssertions();

      const grouped = await group(
        [{ field: `tag:${tags.planet.key}` }, { field: "month" }],
        { colorBy: { field: "hour" } },
      );

      expect(keysOf(grouped[MARS_RETROGRADE])).toStrictEqual([
        [keyOf("mars")],
        ["month_2026_03"],
        ["hour_22"],
      ]);
    });

    it("answers no keys for a field the calendar does not know", async () => {
      expect.hasAssertions();

      const grouped = await group([{ field: "nonsense" }, { field: "year" }]);

      expect(keysOf(grouped[MARS_RETROGRADE])).toStrictEqual([
        [],
        ["year_2026"],
      ]);
    });

    it("reads the keys of the events a filter keeps, with the filter's parameters bound first", async () => {
      expect.hasAssertions();

      const grouped = await group(
        [{ field: `tag:${tags.planet.key}` }, { field: "weekday" }],
        {
          filter: {
            combinator: "AND",
            rules: [
              {
                filterOperator: "IS_ANY_OF",
                path: [`tag:${tags.aspect.key}`],
                values: [tags.aspect.key, tags.direction.key],
              },
              { filterOperator: "CONTAINS", path: ["text"], values: ["mars"] },
            ],
          },
        },
      );

      expect(Object.keys(grouped).toSorted()).toStrictEqual(
        [MARS_RETROGRADE, MOON_CONJUNCT_MARS].toSorted(),
      );
      expect(keysOf(grouped[MARS_RETROGRADE])[1]).toStrictEqual(["weekday_3"]);
    });

    it("refuses more than sixteen levels of grouping, a color level aside", async () => {
      expect.hasAssertions();

      const body = await application.query(
        `query Events($filter: EventFilterGroupInput!, $grouping: EventGroupingInput) {
          events(filter: $filter, grouping: $grouping) { id }
        }`,
        {
          filter: MARCH_FILTER,
          grouping: {
            levels: Array.from({ length: 17 }, () => ({ field: "year" })),
          },
        },
      );

      expect(body.errors?.at(0)?.message).toContain("too_big");
    });

    it("refuses a depth outside what a tag grouping may reach", async () => {
      expect.hasAssertions();

      const body = await application.query(
        `query Events($filter: EventFilterGroupInput!, $grouping: EventGroupingInput) {
          events(filter: $filter, grouping: $grouping) { id }
        }`,
        {
          filter: MARCH_FILTER,
          grouping: {
            levels: [{ depth: 99, field: `tag:${tags.planet.key}` }],
          },
        },
      );

      expect(body.errors?.at(0)?.message).toContain("too_big");
    });
  });

  describe("a tag the isGroupable flag keeps out", () => {
    it("rejects a grouping that names it, naming the tag key and the flag", async () => {
      expect.hasAssertions();

      const mars = tagOf("mars");
      const repository = application.database.repository(Tag);

      await repository.update({ id: mars.id }, { isGroupable: false });

      try {
        const body = await application.query(
          `query Events($filter: EventFilterGroupInput!, $grouping: EventGroupingInput) {
            events(filter: $filter, grouping: $grouping) { id }
            eventGroupPages(filter: $filter, grouping: $grouping) { totalCount }
          }`,
          {
            filter: MARCH_FILTER,
            grouping: {
              levels: [{ field: `tag:${tags.planet.key}`, tags: [mars.key] }],
            },
          },
        );

        expect(body.errors?.at(0)?.message).toMatch(
          new RegExp(`${mars.key}.*isGroupable`, "u"),
        );
      } finally {
        await repository.update({ id: mars.id }, { isGroupable: true });
      }
    });
  });
});
