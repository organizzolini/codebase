import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  DATABASE_TIMEOUT_MILLISECONDS,
  inMarch,
  refreshTagViews,
  seedEvents,
  seedFilterTags,
  startEventsApplication,
  tagCalendarEvent,
} from "../../../testing/events-application";
import { tagRepository } from "../../../testing/tags/tag-repository";

import type {
  EventsApplication,
  FilterTags,
} from "../../../testing/events-application";
import type { Tag } from "@codebase/caelundas-db";

/** A filter variable, as a client writes it. */
interface GroupVariable {
  combinator: "AND" | "OR";
  groups?: GroupVariable[];
  rules?: RuleVariable[];
}

/** One rule of a filter variable, as a client writes it. */
interface RuleVariable {
  filterOperator: string;
  negated?: boolean;
  path: string[];
  values?: string[];
}

/** One group of a view's filter, as the views query answers it. */
interface ViewGroup {
  combinator: "AND" | "OR";
  groups?: ViewGroup[];
  rules?: (Omit<RuleVariable, "filterOperator"> & { operator: string })[];
}

/** A view's filter as a variable: each rule's operator named as the enum. */
function toVariable(group: ViewGroup): GroupVariable {
  return {
    combinator: group.combinator,
    groups: (group.groups ?? []).map((nested) => toVariable(nested)),
    rules: (group.rules ?? []).map(({ operator, ...rule }) => ({
      ...rule,
      filterOperator: operator.toUpperCase(),
    })),
  };
}

const MARS_RETROGRADE = "Mars Retrograde";
const MOON_CONJUNCT_MARS = "Moon Conjunct Mars";
const SUN_ENTERS_ARIES = "Sun Enters Aries";
const EQUINOX_WATCH = "Equinox Watch";

/** The whole fixture, in the order the events query answers it. */
const EVERYTHING = [
  MARS_RETROGRADE,
  MOON_CONJUNCT_MARS,
  SUN_ENTERS_ARIES,
  EQUINOX_WATCH,
];

/**
 * Sends the events and tagRoots queries with filters over HTTP to the events
 * module on a Postgres built by the real migration, covering every filter the
 * calendar offers against a seeded fixture.
 */
describe("events filtering end-to-end suite", { timeout: 60_000 }, () => {
  let application: EventsApplication;
  let tags: FilterTags;

  /** The names of the events a filter keeps, earliest first. */
  async function keep(filter: GroupVariable | null): Promise<string[]> {
    const body = await application.query(
      `query Events($filter: EventFilterGroupInput!) {
        events(filter: $filter) { name }
      }`,
      { filter: inMarch(filter) },
    );

    expect(body.errors).toBeUndefined();

    const { events } = (body.data ?? {}) as {
      events: { name: string }[];
    };

    return events.map(({ name }) => name);
  }

  /** Keeps the events one rule holds for. */
  async function keepWhere(rule: RuleVariable): Promise<string[]> {
    return keep({ combinator: "AND", rules: [rule] });
  }

  /** A rule on a tag root's field. */
  function tagRule(
    root: Tag,
    operator: string,
    values: string[],
    negated?: boolean,
  ): RuleVariable {
    return {
      ...(negated === undefined ? {} : { negated }),
      filterOperator: operator,
      path: [`tag:${root.key}`],
      values,
    };
  }

  beforeAll(async () => {
    application = await startEventsApplication();
    await seedEvents(application.database);
    tags = await seedFilterTags(application.database);
  }, DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await application.stop();
  }, DATABASE_TIMEOUT_MILLISECONDS);

  it("keeps every event without a filter, with an empty one, or with only unfinished rules", async () => {
    expect.hasAssertions();

    await expect(keep(null)).resolves.toStrictEqual(EVERYTHING);
    await expect(
      keep({ combinator: "AND", groups: [], rules: [] }),
    ).resolves.toStrictEqual(EVERYTHING);
    await expect(
      keep({
        combinator: "OR",
        groups: [
          {
            combinator: "AND",
            rules: [{ filterOperator: "CONTAINS", path: ["text"] }],
          },
        ],
        rules: [
          { filterOperator: "IS_ANY_OF", path: ["nonsense"], values: ["1"] },
          { filterOperator: "IS_ANY_OF", path: ["weekday"], values: ["12"] },
        ],
      }),
    ).resolves.toStrictEqual(EVERYTHING);
  });

  it("leaves an unfinished rule out of the condition it sits beside", async () => {
    expect.hasAssertions();

    await expect(
      keep({
        combinator: "AND",
        rules: [
          { filterOperator: "CONTAINS", path: ["text"], values: [" "] },
          { filterOperator: "CONTAINS", path: ["text"], values: ["equinox"] },
        ],
      }),
    ).resolves.toStrictEqual([EQUINOX_WATCH]);
  });

  describe("tags", () => {
    it("returns the Aries events for tag:sign is_any_of sign_zodiac_aries", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["tag:sign"],
          values: ["sign_zodiac_aries"],
        }),
      ).resolves.toStrictEqual([SUN_ENTERS_ARIES, EQUINOX_WATCH]);
    });

    it("ignores an unknown key sign_zodiac_nowhere in a filter", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["tag:sign"],
          values: ["sign_zodiac_aries", "sign_zodiac_nowhere"],
        }),
      ).resolves.toStrictEqual([SUN_ENTERS_ARIES, EQUINOX_WATCH]);
      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["tag:sign"],
          values: ["sign_zodiac_nowhere"],
        }),
      ).resolves.toStrictEqual([]);
    });

    it("matches an event carrying the tag or any tag beneath it", async () => {
      expect.hasAssertions();

      const { aspect, direction, full, major, simple } = tags;

      await expect(
        keepWhere(tagRule(aspect, "IS_ANY_OF", [major.key])),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);
      await expect(
        keepWhere(tagRule(aspect, "IS_ANY_OF", [simple.key])),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);
      await expect(
        keepWhere(
          tagRule(aspect, "IS_ANY_OF", [simple.key, full.key, direction.key]),
        ),
      ).resolves.toStrictEqual([
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
      ]);
    });

    it("requires all of the picked tags for has_all_of", async () => {
      expect.hasAssertions();

      const { aspect, major, moon, sign } = tags;

      await expect(
        keepWhere(tagRule(aspect, "HAS_ALL_OF", [major.key, moon.key])),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);
      await expect(
        keepWhere(tagRule(aspect, "HAS_ALL_OF", [major.key, sign.key])),
      ).resolves.toStrictEqual([]);
    });

    it("drops the events carrying any picked tag for is_none_of, as a negated is_any_of does", async () => {
      expect.hasAssertions();

      const { aspect, moon } = tags;
      const withoutTheMoon = [MARS_RETROGRADE, SUN_ENTERS_ARIES, EQUINOX_WATCH];

      await expect(
        keepWhere(tagRule(aspect, "IS_NONE_OF", [moon.key])),
      ).resolves.toStrictEqual(withoutTheMoon);
      await expect(
        keepWhere(tagRule(aspect, "IS_ANY_OF", [moon.key], true)),
      ).resolves.toStrictEqual(withoutTheMoon);
    });

    it("treats a pick that is no tag as a tag the data lacks", async () => {
      expect.hasAssertions();

      const { aspect } = tags;

      await expect(
        keepWhere(tagRule(aspect, "IS_ANY_OF", ["no-such-tag"])),
      ).resolves.toStrictEqual([]);
      await expect(
        keepWhere(tagRule(aspect, "IS_NONE_OF", ["no-such-tag"])),
      ).resolves.toStrictEqual(EVERYTHING);
    });

    it("compares the numbers the tags beneath a root are named for", async () => {
      expect.hasAssertions();

      const { aspect } = tags;

      await expect(
        keepWhere(tagRule(aspect, "GTE", ["6"])),
      ).resolves.toStrictEqual([SUN_ENTERS_ARIES, EQUINOX_WATCH]);
      await expect(
        keepWhere(tagRule(aspect, "EQ", ["2"])),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);
      await expect(
        keepWhere(tagRule(aspect, "BETWEEN", ["3", "8"])),
      ).resolves.toStrictEqual([EQUINOX_WATCH]);
      await expect(
        keepWhere(tagRule(aspect, "NEQ", ["6"])),
      ).resolves.toStrictEqual([
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
      ]);
      await expect(
        keepWhere(tagRule(aspect, "NOT_BETWEEN", ["2", "12"])),
      ).resolves.toStrictEqual([MARS_RETROGRADE]);
    });

    it("never reads the root's own name as a number", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere(tagRule(tags.aspect, "LT", ["1"])),
      ).resolves.toStrictEqual([]);
    });
  });

  describe("derived fields", () => {
    it("keeps the events overlapping a range of local days", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "BETWEEN",
          path: ["date"],
          values: ["2026-03-10", "2026-03-10"],
        }),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);
      await expect(
        keepWhere({
          filterOperator: "BETWEEN",
          path: ["date"],
          values: ["2026-03-04", "2026-03-04"],
        }),
      ).resolves.toStrictEqual([MARS_RETROGRADE]);
      await expect(
        keepWhere({
          filterOperator: "BETWEEN",
          path: ["date"],
          values: ["2026-03-21", "2026-03-21"],
        }),
      ).resolves.toStrictEqual([EQUINOX_WATCH]);
      await expect(
        keepWhere({
          filterOperator: "NOT_BETWEEN",
          path: ["date"],
          values: ["2026-03-04", "2026-03-19"],
        }),
      ).resolves.toStrictEqual([SUN_ENTERS_ARIES, EQUINOX_WATCH]);
    });

    it("keeps the events starting on picked weekdays in their own zone", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["weekday"],
          values: ["2"],
        }),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);
      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["weekday"],
          values: ["5"],
        }),
      ).resolves.toStrictEqual([SUN_ENTERS_ARIES, EQUINOX_WATCH]);
      await expect(
        keepWhere({
          filterOperator: "IS_NONE_OF",
          path: ["weekday"],
          values: ["5"],
        }),
      ).resolves.toStrictEqual([MARS_RETROGRADE, MOON_CONJUNCT_MARS]);
    });

    it("keeps the events starting within a range or an ordering of local hours", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "BETWEEN",
          path: ["hour"],
          values: ["8", "8"],
        }),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);
      await expect(
        keepWhere({ filterOperator: "GT", path: ["hour"], values: ["20"] }),
      ).resolves.toStrictEqual([MARS_RETROGRADE, EQUINOX_WATCH]);
      await expect(
        keepWhere({
          filterOperator: "NOT_BETWEEN",
          path: ["hour"],
          values: ["0", "21"],
        }),
      ).resolves.toStrictEqual([MARS_RETROGRADE, EQUINOX_WATCH]);
    });

    it("keeps the events whose duration falls in a bucket", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["duration"],
          values: ["instant"],
        }),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS, SUN_ENTERS_ARIES]);
      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["duration"],
          values: ["hours"],
        }),
      ).resolves.toStrictEqual([MARS_RETROGRADE, EQUINOX_WATCH]);
      await expect(
        keepWhere({
          filterOperator: "IS_NONE_OF",
          path: ["duration"],
          values: ["instant"],
        }),
      ).resolves.toStrictEqual([MARS_RETROGRADE, EQUINOX_WATCH]);
      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["duration"],
          values: ["months"],
        }),
      ).resolves.toStrictEqual([]);
    });

    it("compares the duration in minutes", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "GT",
          path: ["duration-minutes"],
          values: ["100"],
        }),
      ).resolves.toStrictEqual([EQUINOX_WATCH]);
      await expect(
        keepWhere({
          filterOperator: "BETWEEN",
          path: ["duration-minutes"],
          values: ["0", "90"],
        }),
      ).resolves.toStrictEqual([
        MARS_RETROGRADE,
        MOON_CONJUNCT_MARS,
        SUN_ENTERS_ARIES,
      ]);
      await expect(
        keepWhere({
          filterOperator: "EQ",
          path: ["duration-minutes"],
          values: ["0"],
        }),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS, SUN_ENTERS_ARIES]);
    });

    it("ignores the removed temporality calendar field and reads time keys on each edge", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "IS_ANY_OF",
          path: ["temporality"],
          values: ["Duration"],
        }),
      ).resolves.toStrictEqual(EVERYTHING);
      await expect(
        keepWhere({
          filterOperator: "HAS_ANY_OF",
          path: [],
          values: ["day_2026_03_04"],
        }),
      ).resolves.toStrictEqual([MARS_RETROGRADE]);
      await expect(
        keepWhere({
          filterOperator: "HAS_ANY_OF",
          path: [],
          values: ["end_day_2026_03_05"],
        }),
      ).resolves.toStrictEqual([MARS_RETROGRADE]);
      await expect(
        keepWhere({
          filterOperator: "HAS_ANY_OF",
          path: [],
          values: ["during_day_2026_03_05"],
        }),
      ).resolves.toStrictEqual([MARS_RETROGRADE]);
    });

    it("searches the name and the note, ignoring case, with wildcards taken literally", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "CONTAINS",
          path: ["text"],
          values: ["EQUINOX"],
        }),
      ).resolves.toStrictEqual([EQUINOX_WATCH]);
      await expect(
        keepWhere({
          filterOperator: "CONTAINS",
          path: ["text"],
          values: ["description"],
        }),
      ).resolves.toStrictEqual(EVERYTHING);
      await expect(
        keepWhere({
          filterOperator: "CONTAINS",
          path: ["text"],
          values: ["%"],
        }),
      ).resolves.toStrictEqual([]);
      await expect(
        keepWhere({
          filterOperator: "NOT_CONTAINS",
          path: ["text"],
          values: ["mars"],
        }),
      ).resolves.toStrictEqual([SUN_ENTERS_ARIES, EQUINOX_WATCH]);
    });
  });

  describe("combinators", () => {
    it("nests groups, joining each under its own combinator", async () => {
      expect.hasAssertions();

      await expect(
        keep({
          combinator: "OR",
          groups: [
            {
              combinator: "AND",
              rules: [
                {
                  filterOperator: "IS_ANY_OF",
                  path: ["weekday"],
                  values: ["2"],
                },
                {
                  filterOperator: "BETWEEN",
                  path: ["hour"],
                  values: ["8", "8"],
                },
              ],
            },
          ],
          rules: [
            { filterOperator: "CONTAINS", path: ["text"], values: ["equinox"] },
          ],
        }),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS, EQUINOX_WATCH]);
    });

    it("flips a negated rule", async () => {
      expect.hasAssertions();

      await expect(
        keepWhere({
          filterOperator: "CONTAINS",
          negated: true,
          path: ["text"],
          values: ["mars"],
        }),
      ).resolves.toStrictEqual([SUN_ENTERS_ARIES, EQUINOX_WATCH]);
    });
  });

  describe("boundary", () => {
    it("rejects a combinator the schema does not know", async () => {
      expect.hasAssertions();

      const body = await application.query(
        `query($filter: EventFilterGroupInput!) {
          events(filter: $filter) { name }
        }`,
        { filter: inMarch({ combinator: "XOR" }) },
      );

      expect(body.errors?.at(0)?.message).toMatch(/EventFilterCombinator/u);
    });

    it("rejects a rule with no filter operator", async () => {
      expect.hasAssertions();

      const body = await application.query(
        `query($filter: EventFilterGroupInput!) {
          events(filter: $filter) { name }
        }`,
        {
          filter: inMarch({ combinator: "AND", rules: [{ path: ["text"] }] }),
        },
      );

      expect(body.errors?.at(0)?.message).toMatch(/filterOperator/u);
    });
  });

  describe("tag roots", () => {
    const TAG_ROOTS = `
      query TagRoots($filter: EventFilterGroupInput) {
        tagRoots(filter: $filter) { name values { name count } }
      }
    `;

    /** The counts of every tag a filtered tagRoots query answers, by name. */
    async function count(
      filter: GroupVariable | null,
    ): Promise<Record<string, number>> {
      const body = await application.query(TAG_ROOTS, { filter });

      expect(body.errors).toBeUndefined();

      const { tagRoots } = (body.data ?? {}) as {
        tagRoots: { values: { count: number; name: string }[] }[];
      };

      return Object.fromEntries(
        tagRoots.flatMap(({ values }) =>
          values.map((value) => [value.name, value.count]),
        ),
      );
    }

    it("counts the events the filter keeps", async () => {
      expect.hasAssertions();

      const everything = await count(null);
      const tuesdays = await count({
        combinator: "AND",
        rules: [
          { filterOperator: "IS_ANY_OF", path: ["weekday"], values: ["2"] },
        ],
      });

      expect(everything).toMatchObject({
        Conjunct: 1,
        "Luminary Moon": 1,
        Mars: 1,
      });
      expect(tuesdays).toMatchObject({
        Conjunct: 1,
        "Luminary Moon": 1,
        Mars: 0,
      });
    });
  });

  describe("views", () => {
    const VIEWS = `
      query Views {
        views {
          id
          name
          description
          filter {
            combinator
            rules { path operator values negated }
            groups {
              combinator
              rules { path operator values negated }
              groups {
                combinator
                rules { path operator values negated }
                groups { combinator }
              }
            }
          }
        }
        defaultView { id }
      }
    `;

    /** Asks for the views and the default among them. */
    async function askViews(): Promise<{
      defaultView: null | { id: string };
      views: {
        filter: Record<string, unknown>;
        id: string;
      }[];
    }> {
      const body = await application.query(VIEWS);

      expect(body.errors).toBeUndefined();

      return body.data as never;
    }

    it("serves every built-in view in menu order", async () => {
      expect.hasAssertions();

      const { views } = await askViews();

      expect(views.map(({ id }) => id)).toStrictEqual([
        "highlights",
        "major-aspects",
        "aspects-without-the-moon",
        "aspect-patterns",
        "planet-sign-events",
        "planetary-cycles",
        "daily-cycles",
      ]);
    });

    it("writes each view's filter directly in tag keys", async () => {
      expect.hasAssertions();

      const { views } = await askViews();
      const highlights = views.find(({ id }) => id === "highlights");

      const notTheMoon = {
        negated: false,
        operator: "is_none_of",
        path: [`tag:${tags.body.key}`],
        values: [tags.luminaryMoon.key],
      };

      expect(highlights?.filter).toStrictEqual({
        combinator: "AND",
        groups: [
          {
            combinator: "OR",
            groups: [
              {
                combinator: "AND",
                groups: [],
                rules: [
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: [`tag:${tags.aspect.key}`],
                    values: [tags.major.key],
                  },
                  notTheMoon,
                ],
              },
              {
                combinator: "AND",
                groups: [],
                rules: [
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: [`tag:${tags.sign.key}`],
                    values: [tags.full.key],
                  },
                  notTheMoon,
                ],
              },
              {
                combinator: "OR",
                groups: [],
                rules: [
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:planetary"],
                    values: ["planetary_direction"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:planetary"],
                    values: ["planetary_synodic"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:eclipse"],
                    values: ["eclipse_solar"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:eclipse"],
                    values: ["eclipse_lunar"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:lunar"],
                    values: ["lunar_phase"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:lunar"],
                    values: ["lunar_apsides"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_quarters"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_eighths"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_hexadecan"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_interval"],
                  },
                  {
                    negated: false,
                    operator: "is_any_of",
                    path: ["tag:yearly"],
                    values: ["yearly_helios"],
                  },
                ],
              },
            ],
            rules: [],
          },
        ],
        rules: [
          {
            negated: false,
            operator: "is_none_of",
            path: ["tag:temporality"],
            values: ["temporality_perfective_boundary"],
          },
        ],
      });
    });

    it("keeps the events of a tag and of a sign together, not either of them", async () => {
      expect.hasAssertions();

      const sorted = async (...keys: string[]): Promise<string[]> => {
        const names = await keepWhere(tagRule(tags.sign, "IS_ANY_OF", keys));

        return names.toSorted();
      };

      await expect(
        sorted(tags.full.key, tags.aries.key),
      ).resolves.toStrictEqual(["Sun Enters Aries"]);
      await expect(
        sorted(tags.full.key, tags.aries.key, tags.taurus.key),
      ).resolves.toStrictEqual(["Mars Retrograde", "Sun Enters Aries"]);
      await expect(
        sorted(tags.aries.key, tags.taurus.key),
      ).resolves.toStrictEqual([
        "Equinox Watch",
        "Mars Retrograde",
        "Sun Enters Aries",
      ]);
      await expect(sorted(tags.full.key)).resolves.toStrictEqual([
        "Mars Retrograde",
        "Sun Enters Aries",
      ]);
      await expect(sorted(tags.transit.key)).resolves.toStrictEqual([
        "Mars Retrograde",
        "Sun Enters Aries",
      ]);
    });

    it("opens on the default view, which filters the events when sent back", async () => {
      expect.hasAssertions();

      const { defaultView, views } = await askViews();

      expect(defaultView).toStrictEqual({ id: "highlights" });

      const filter = views.find(({ id }) => id === "highlights")?.filter;

      await expect(
        keep(toVariable(filter as unknown as ViewGroup)),
      ).resolves.toStrictEqual([MARS_RETROGRADE, SUN_ENTERS_ARIES]);
    });
  });

  it("filters by a Duration tag like any other, a span carrying one unit", async () => {
    expect.hasAssertions();

    const repository = tagRepository(application.database.dataSource);
    const duration = await repository.save(
      repository.create({ name: "Duration", slug: "duration" }),
    );
    const progressive = await repository.save(
      repository.create({
        name: "Progressive",
        parent: duration,
        slug: "progressive",
      }),
    );
    const hours = await repository.save(
      repository.create({ name: "Hours", parent: progressive, slug: "hours" }),
    );
    const days = await repository.save(
      repository.create({ name: "Days", parent: progressive, slug: "days" }),
    );

    for (const [name, unit] of [
      [MOON_CONJUNCT_MARS, hours],
      [MARS_RETROGRADE, days],
    ] as const) {
      await tagCalendarEvent(application.database, name, [unit]);
    }
    await refreshTagViews(application.database);

    await expect(
      keepWhere(tagRule(duration, "IS_ANY_OF", [hours.key])),
    ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);
    await expect(
      keepWhere(tagRule(duration, "IS_ANY_OF", [hours.key, days.key])),
    ).resolves.toStrictEqual([MARS_RETROGRADE, MOON_CONJUNCT_MARS]);
    await expect(
      keepWhere(tagRule(duration, "IS_NONE_OF", [days.key])),
    ).resolves.toContain(SUN_ENTERS_ARIES);
  });

  it("accepts a groupable non-filterable tag, and rejects a rule naming a tag with neither flag", async () => {
    expect.hasAssertions();

    const { aspect, major, moon } = tags;
    const repository = application.database.dataSource.getRepository("Tag");

    await expect(
      keepWhere(tagRule(aspect, "IS_ANY_OF", [moon.key])),
    ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);

    await repository.update(moon.id, { isFilterable: false });

    try {
      await expect(
        keepWhere(tagRule(aspect, "IS_ANY_OF", [moon.key])),
      ).resolves.toStrictEqual([MOON_CONJUNCT_MARS]);

      await repository.update(moon.id, { isGroupable: false });

      const single = await application.query(
        `query Events($filter: EventFilterGroupInput!) {
          events(filter: $filter) { name }
        }`,
        {
          filter: inMarch({
            combinator: "AND",
            rules: [tagRule(aspect, "IS_ANY_OF", [moon.key])],
          }),
        },
      );
      const mixed = await application.query(
        `query Events($filter: EventFilterGroupInput!) {
          events(filter: $filter) { name }
        }`,
        {
          filter: inMarch({
            combinator: "AND",
            rules: [tagRule(aspect, "IS_ANY_OF", [moon.key, major.key])],
          }),
        },
      );
      const pattern = new RegExp(`${moon.key}.*isFilterable.*isGroupable`, "u");

      expect(single.errors?.at(0)?.message).toMatch(pattern);
      expect(mixed.errors?.at(0)?.message).toMatch(pattern);
    } finally {
      await repository.update(moon.id, {
        isFilterable: true,
        isGroupable: true,
      });
    }
  });
});
