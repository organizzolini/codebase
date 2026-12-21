import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createEventRecord } from "../../../testing/event-record";
import { createTagIndex } from "../../../testing/tags/tag-index";

import { FilteringService } from "./filtering.service";
import { EventFilterCalendarFieldsService } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "./modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "./modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "./modules/event-filter-values/event-filter-values.service";
import { EventFilterCombinator } from "./modules/filterable/event-filter-combinator.entities";
import { FilterOperator } from "./modules/filterable/event-filter-rule.entities";
import { FilterableService } from "./modules/filterable/filterable.service";

import type { EventRecord } from "../events/events.types";
import type { TagIndex } from "../tags/tags.types";
import type { EventFilterGroup, EventFilterRule } from "./filtering.types";

const values = new EventFilterValuesService();
const filterable = {
  sanitize: vi.fn<(filter: unknown) => unknown>((filter) => filter),
} as unknown as FilterableService;
const service = new FilteringService(
  new EventFilterCalendarFieldsService(
    new EventFilterTimeKeysService(values),
    values,
  ),
  filterable,
  new EventFilterNumbersService(values),
  values,
);

const MARS = "0199b1a0-0000-7000-8000-000000000001";
const ROOT = "0199b1a0-0000-7000-8000-000000000002";
const HARMONIC_6 = "0199b1a0-0000-7000-8000-000000000003";
const HARMONIC_12 = "0199b1a0-0000-7000-8000-000000000004";
const SERIES = "0199b1a0-0000-7000-8000-000000000005";
const MARS_KEY = "planet_mars";
const ROOT_KEY = "planet";
const SERIES_KEY = "series";
const TAG_PATH = `tag:${ROOT_KEY}`;

/** The graph the tag rules read: a root, Mars under it, and two harmonics. */
const INDEX: Promise<TagIndex> = createTagIndex([
  {
    children: [{ id: MARS, key: MARS_KEY, name: "Mars" }],
    id: ROOT,
    key: ROOT_KEY,
    name: "Planet",
  },
  {
    children: [
      { id: HARMONIC_6, key: "series_harmonic-6", name: "Harmonic 6" },
      { id: HARMONIC_12, key: "series_harmonic-12", name: "Harmonic 12" },
    ],
    id: SERIES,
    key: SERIES_KEY,
    name: "Series",
  },
]);

/** An event carrying the tags, and the fields a test sets. */
function event(
  fields: Partial<EventRecord> = {},
  ...tagIds: string[]
): EventRecord {
  return createEventRecord({
    allTagIds: new Set(tagIds),
    id: "event",
    ...fields,
  });
}

/** A group of rules, and groups when given. */
function group(
  combinator: "and" | "or",
  rules: EventFilterRule[],
  groups: EventFilterGroup[] = [],
): EventFilterGroup {
  return { combinator, groups, rules };
}

/** Whether one rule alone passes an event, or null when it compiles to nothing. */
async function passes(
  single: EventFilterRule,
  subject: EventRecord,
): Promise<boolean | null> {
  const test = service.compile(group("and", [single]), await INDEX);

  return test === null ? null : test(subject);
}

/** One finished-or-not rule, with the optional parts defaulted. */
function rule(
  path: string,
  operator: string,
  ruleValues: string[] = [],
  negated = false,
): EventFilterRule {
  return { negated, operator, path: [path], values: ruleValues };
}

describe(FilteringService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(FilteringService, {
      mocks: [FilterableService],
      providers: [
        EventFilterCalendarFieldsService,
        EventFilterNumbersService,
        EventFilterTimeKeysService,
        EventFilterValuesService,
      ],
    });

    expect(instance).toBeInstanceOf(FilteringService);
  });

  describe("compile", () => {
    it("compiles to nothing for no filter or an empty one", async () => {
      expect.hasAssertions();

      const index = await INDEX;

      expect(service.compile(undefined, index)).toBeNull();
      expect(service.compile(null, index)).toBeNull();
      expect(service.compile(group("and", []), index)).toBeNull();
      expect(
        service.compile(group("or", [], [group("and", [])]), index),
      ).toBeNull();
    });

    it("joins rules and nested groups under each group's combinator", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const mars = rule(TAG_PATH, "is_any_of", [MARS_KEY]);
      const text = rule("text", "contains", ["retro"]);
      const both = service.compile(group("and", [mars, text]), index);
      const either = service.compile(group("or", [mars, text]), index);
      const nested = service.compile(
        group("and", [mars], [group("or", [text])]),
        index,
      );
      const marsOnly = event({ name: "x" }, MARS);

      expect(both?.(marsOnly)).toBe(false);
      expect(either?.(marsOnly)).toBe(true);
      expect(nested?.(event({ name: "retro" }, MARS))).toBe(true);
      expect(nested?.(marsOnly)).toBe(false);
    });

    it("leaves out rules that are not finished, and groups left empty", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const unfinished = [
        rule(TAG_PATH, "is_any_of"),
        rule(TAG_PATH, "unknown", [MARS_KEY]),
        rule("text", "contains", [" "]),
        rule("date", "between", ["2026-03-02"]),
        rule("weekday", "is_any_of", ["9"]),
        rule("hour", "between", ["5", "2"]),
        rule("duration", "is_any_of", ["unknown"]),
        rule("temporality", "is_any_of"),
        rule("mystery", "is_any_of", ["x"]),
        rule("duration-minutes", "gt", ["abc"]),
      ];

      expect(service.compile(group("and", unfinished), index)).toBeNull();
      expect(
        service.compile(
          group("and", [...unfinished, rule("text", "contains", ["a"])]),
          index,
        )?.(event({ name: "a" })),
      ).toBe(true);
    });

    describe("tags", () => {
      it("matches any, all or none of the picked tags", async () => {
        expect.hasAssertions();

        const marsEvent = event({}, MARS);

        await expect(
          passes(rule(TAG_PATH, "is_any_of", [MARS_KEY, ROOT_KEY]), marsEvent),
        ).resolves.toBe(true);
        await expect(
          passes(rule(TAG_PATH, "has_all_of", [MARS_KEY, ROOT_KEY]), marsEvent),
        ).resolves.toBe(false);
        await expect(
          passes(
            rule(TAG_PATH, "has_all_of", [MARS_KEY, ROOT_KEY]),
            event({}, MARS, ROOT),
          ),
        ).resolves.toBe(true);
        await expect(
          passes(rule(TAG_PATH, "is_none_of", [MARS_KEY]), marsEvent),
        ).resolves.toBe(false);
        await expect(
          passes(rule(TAG_PATH, "is_none_of", [MARS_KEY]), event()),
        ).resolves.toBe(true);
      });

      it("matches an event carrying only one of the picks with has_any_of", async () => {
        expect.hasAssertions();

        await expect(
          passes(
            rule(TAG_PATH, "has_any_of", [MARS_KEY, ROOT_KEY]),
            event({}, MARS),
          ),
        ).resolves.toBe(true);
        await expect(
          passes(rule(TAG_PATH, "has_any_of", [MARS_KEY]), event()),
        ).resolves.toBe(false);
      });

      it("keeps an unknown key or raw uuid out of the match", async () => {
        expect.hasAssertions();

        await expect(
          passes(
            rule(TAG_PATH, "has_all_of", [MARS_KEY, "sign_zodiac_nowhere"]),
            event({}, MARS),
          ),
        ).resolves.toBe(false);
        await expect(
          passes(
            rule(TAG_PATH, "is_any_of", ["sign_zodiac_nowhere"]),
            event({}, MARS),
          ),
        ).resolves.toBe(false);
        await expect(
          passes(rule(TAG_PATH, "is_any_of", [MARS]), event({}, MARS)),
        ).resolves.toBe(false);
      });

      it("deduplicates repeated tag keys in a has_all_of rule", async () => {
        expect.hasAssertions();

        await expect(
          passes(
            rule(TAG_PATH, "has_all_of", [MARS_KEY, MARS_KEY]),
            event({}, MARS),
          ),
        ).resolves.toBe(true);
      });

      it("flips a negated rule", async () => {
        expect.hasAssertions();

        await expect(
          passes(
            rule(TAG_PATH, "is_any_of", [MARS_KEY], true),
            event({}, MARS),
          ),
        ).resolves.toBe(false);
      });

      it("compares the numbers its tags are named for", async () => {
        expect.hasAssertions();

        const path = `tag:${SERIES_KEY}`;

        await expect(
          passes(rule(path, "gt", ["6"]), event({}, HARMONIC_12)),
        ).resolves.toBe(true);
        await expect(
          passes(rule(path, "gt", ["6"]), event({}, HARMONIC_6)),
        ).resolves.toBe(false);
        await expect(
          passes(rule(path, "between", ["5", "7"]), event({}, HARMONIC_6)),
        ).resolves.toBe(true);
        await expect(
          passes(rule(path, "between", ["5", "7"]), event({}, MARS)),
        ).resolves.toBe(false);
      });

      it("flips a range that is not between", async () => {
        expect.hasAssertions();

        const path = `tag:${SERIES_KEY}`;

        await expect(
          passes(rule(path, "not_between", ["5", "7"]), event({}, HARMONIC_6)),
        ).resolves.toBe(false);
        await expect(
          passes(rule(path, "neq", ["6"]), event({}, HARMONIC_12)),
        ).resolves.toBe(true);
      });
    });

    describe("derived fields", () => {
      it("reads the local days an event overlaps", async () => {
        expect.hasAssertions();

        const between = rule("date", "between", ["2026-03-02", "2026-03-04"]);
        const inside = event({
          endLocalDay: "2026-03-05",
          startLocalDay: "2026-03-04",
        });
        const outside = event({
          endLocalDay: "2026-03-01",
          startLocalDay: "2026-03-01",
        });

        await expect(passes(between, inside)).resolves.toBe(true);
        await expect(passes(between, outside)).resolves.toBe(false);
        await expect(
          passes(rule("date", "not_between", between.values), outside),
        ).resolves.toBe(true);
        await expect(
          passes(rule("date", "nonsense", between.values), outside),
        ).resolves.toBeNull();
      });

      it("picks weekdays, whether as numbers or texts, once each", async () => {
        expect.hasAssertions();

        // 2026-03-01 is a Sunday.
        const picked = rule("weekday", "is_any_of", ["0", "0", "3"]);

        await expect(passes(picked, event())).resolves.toBe(true);
        await expect(
          passes(rule("weekday", "is_none_of", ["0"]), event()),
        ).resolves.toBe(false);
        await expect(
          passes(picked, event({ startLocalDay: "2026-03-02" })),
        ).resolves.toBe(false);
      });

      it("compares the local hour, as a range or an ordering", async () => {
        expect.hasAssertions();

        const nine = event({ startLocalHour: 9 });

        await expect(
          passes(rule("hour", "between", ["8", "10"]), nine),
        ).resolves.toBe(true);
        await expect(
          passes(rule("hour", "not_between", ["8", "10"]), nine),
        ).resolves.toBe(false);
        await expect(passes(rule("hour", "gte", ["10"]), nine)).resolves.toBe(
          false,
        );
        await expect(passes(rule("hour", "lt", ["10"]), nine)).resolves.toBe(
          true,
        );
      });

      it("keeps the events whose duration falls in the picked buckets", async () => {
        expect.hasAssertions();

        const picked = rule("duration", "is_any_of", ["minutes", "hours"]);

        await expect(
          passes(picked, event({ durationMinutes: 30 })),
        ).resolves.toBe(true);
        await expect(
          passes(picked, event({ durationMinutes: 2000 })),
        ).resolves.toBe(false);
        await expect(
          passes(
            rule("duration", "is_none_of", ["instant"]),
            event({ durationMinutes: 0 }),
          ),
        ).resolves.toBe(false);
      });

      it("compares the duration in minutes", async () => {
        expect.hasAssertions();

        const hour = event({ durationMinutes: 60 });

        await expect(
          passes(rule("duration-minutes", "eq", ["60"]), hour),
        ).resolves.toBe(true);
        await expect(
          passes(rule("duration-minutes", "neq", ["60"]), hour),
        ).resolves.toBe(false);
        await expect(
          passes(rule("duration-minutes", "between", ["1", "59"]), hour),
        ).resolves.toBe(false);
      });

      it("ignores the removed temporality calendar field", async () => {
        expect.hasAssertions();

        await expect(
          passes(rule("temporality", "is_any_of", ["Instant"]), event()),
        ).resolves.toBeNull();
      });

      it("reads time keys on start, end and during edges across month boundaries", async () => {
        expect.hasAssertions();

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
        const startRule: EventFilterRule = {
          negated: false,
          operator: "has_any_of",
          path: [],
          values: ["month_2026_03"],
        };
        const endRule: EventFilterRule = {
          negated: false,
          operator: "has_any_of",
          path: [],
          values: ["end_month_2026_03"],
        };
        const duringRule: EventFilterRule = {
          negated: false,
          operator: "has_any_of",
          path: [],
          values: ["during_month_2026_03"],
        };

        await expect(passes(startRule, lateMarch)).resolves.toBe(true);
        await expect(passes(startRule, earlyMarch)).resolves.toBe(false);
        await expect(passes(endRule, lateMarch)).resolves.toBe(false);
        await expect(passes(endRule, earlyMarch)).resolves.toBe(true);
        await expect(passes(duringRule, lateMarch)).resolves.toBe(true);
        await expect(passes(duringRule, earlyMarch)).resolves.toBe(true);
      });

      it("supports negated time keys, bare period names, and mixing time keys with real tags", async () => {
        expect.hasAssertions();

        const marchMars = event(
          { endLocalDay: "2026-03-04", startLocalDay: "2026-03-04" },
          MARS,
        );
        const laterEvent = event({
          endLocalDay: "2026-05-01",
          startLocalDay: "2026-05-01",
        });

        await expect(
          passes(
            {
              negated: true,
              operator: "has_any_of",
              path: [],
              values: ["month_2026_03", "month_2026_04"],
            },
            laterEvent,
          ),
        ).resolves.toBe(true);
        await expect(
          passes(
            {
              negated: true,
              operator: "has_any_of",
              path: [],
              values: ["month_2026_03", "month_2026_04"],
            },
            marchMars,
          ),
        ).resolves.toBe(false);
        await expect(
          passes(
            {
              negated: true,
              operator: "has_any_of",
              path: [],
              values: ["month"],
            },
            marchMars,
          ),
        ).resolves.toBe(false);
        await expect(
          passes(
            {
              negated: false,
              operator: "has_all_of",
              path: [],
              values: ["month_2026_03", MARS_KEY],
            },
            marchMars,
          ),
        ).resolves.toBe(true);
        await expect(
          passes(
            {
              negated: false,
              operator: "is_none_of",
              path: [],
              values: ["month_2026_03"],
            },
            laterEvent,
          ),
        ).resolves.toBe(true);
      });

      it("matches text literally in either column, ignoring case", async () => {
        expect.hasAssertions();

        await expect(
          passes(
            rule("text", "contains", ["RETRO"]),
            event({ name: "Mars retrograde" }),
          ),
        ).resolves.toBe(true);
        await expect(
          passes(
            rule("text", "contains", ["RETRO"]),
            event({ name: "x", note: "a Retro note" }),
          ),
        ).resolves.toBe(true);
        await expect(
          passes(rule("text", "contains", ["%"]), event({ name: "100%" })),
        ).resolves.toBe(true);
        await expect(
          passes(rule("text", "not_contains", ["retro"]), event({ name: "x" })),
        ).resolves.toBe(true);
        await expect(
          passes(rule("text", "contains", ["a", "b"]), event()),
        ).resolves.toBeNull();
      });

      it("flips a negated rule", async () => {
        expect.hasAssertions();

        await expect(
          passes(rule("text", "contains", ["x"], true), event({ name: "x" })),
        ).resolves.toBe(false);
      });
    });
  });

  describe("readDateRange", () => {
    it("reads the first finished between rule of an and group", () => {
      expect.hasAssertions();

      expect(
        service.readDateRange(
          group("and", [
            rule("date", "between", ["bad"]),
            rule("date", "between", ["2026-03-02", "2026-03-09"]),
          ]),
        ),
      ).toStrictEqual(["2026-03-02", "2026-03-09"]);
    });

    it("reads none from no filter, an or group, a negated rule or another operator", () => {
      expect.hasAssertions();

      const days = ["2026-03-02", "2026-03-09"];

      expect(service.readDateRange(null)).toBeNull();
      expect(
        service.readDateRange(group("or", [rule("date", "between", days)])),
      ).toBeNull();
      expect(
        service.readDateRange(
          group("and", [rule("date", "between", days, true)]),
        ),
      ).toBeNull();
      expect(
        service.readDateRange(
          group("and", [rule("date", "not_between", days)]),
        ),
      ).toBeNull();
    });

    it("reads none from time-key-only rules so explicit date queries require a date rule", () => {
      expect.hasAssertions();

      expect(
        service.readDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["month_2026_03"],
            },
          ]),
        ),
      ).toBeNull();
      expect(
        service.readDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["during_month_2026_03"],
            },
          ]),
        ),
      ).toBeNull();
    });
  });

  describe("readBoundingDateRange", () => {
    it("reads explicit date rules first, then positive top-level time-key rules for SQL pre-filtering", () => {
      expect.hasAssertions();

      expect(
        service.readBoundingDateRange(
          group("and", [
            rule("date", "between", ["2026-03-02", "2026-03-09"]),
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["month_2026_04"],
            },
          ]),
        ),
      ).toStrictEqual(["2026-03-02", "2026-03-09"]);
      expect(
        service.readBoundingDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["month_2026_03"],
            },
          ]),
        ),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(
        service.readBoundingDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["end_month_2026_03", "during_month_2026_04"],
            },
          ]),
        ),
      ).toStrictEqual(["2026-03-01", "2026-04-30"]);
      expect(
        service.readBoundingDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_all_of",
              path: [],
              values: ["month_2026_03", MARS_KEY],
            },
          ]),
        ),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(
        service.readBoundingDateRange(
          group("and", [
            {
              negated: true,
              operator: "has_any_of",
              path: [],
              values: ["month_2026_03"],
            },
          ]),
        ),
      ).toBeNull();
      expect(
        service.readBoundingDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["month_2026_03", MARS_KEY],
            },
          ]),
        ),
      ).toBeNull();
      expect(service.readBoundingDateRange(null)).toBeNull();
    });
  });

  describe("readOverlapDateRange", () => {
    it("reads explicit date rules and during time-key rules, but not start or end edge keys", () => {
      expect.hasAssertions();

      expect(
        service.readOverlapDateRange(
          group("and", [rule("date", "between", ["2026-03-02", "2026-03-09"])]),
        ),
      ).toStrictEqual(["2026-03-02", "2026-03-09"]);
      expect(
        service.readOverlapDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["during_month_2026_03"],
            },
          ]),
        ),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(
        service.readOverlapDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_all_of",
              path: [],
              values: ["during_month_2026_03", MARS_KEY],
            },
          ]),
        ),
      ).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(
        service.readOverlapDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["month_2026_03"],
            },
          ]),
        ),
      ).toBeNull();
      expect(
        service.readOverlapDateRange(
          group("and", [
            {
              negated: false,
              operator: "has_any_of",
              path: [],
              values: ["end_month_2026_03", "during_month_2026_04"],
            },
          ]),
        ),
      ).toBeNull();
      expect(service.readOverlapDateRange(null)).toBeNull();
    });
  });

  describe("parse", () => {
    it("answers null for no filter", () => {
      expect.hasAssertions();

      expect(service.parse(undefined)).toBeNull();
      expect(service.parse(null)).toBeNull();
    });

    it("fills the lists, values and negation a request left out", () => {
      expect.hasAssertions();

      expect(
        service.parse({
          combinator: "or",
          rules: [{ filterOperator: "contains", path: ["text"] }],
        }),
      ).toStrictEqual({
        combinator: "or",
        groups: [],
        rules: [
          { negated: false, operator: "contains", path: ["text"], values: [] },
        ],
      });
    });

    it("validates the groups nested in a group", () => {
      expect.hasAssertions();

      expect(
        service.parse({
          combinator: "and",
          groups: [
            {
              combinator: "or",
              groups: null,
              rules: [
                {
                  filterOperator: "is_any_of",
                  negated: true,
                  path: ["weekday"],
                  values: ["1", "2"],
                },
              ],
            },
          ],
          rules: null,
        }),
      ).toStrictEqual({
        combinator: "and",
        groups: [
          {
            combinator: "or",
            groups: [],
            rules: [
              {
                negated: true,
                operator: "is_any_of",
                path: ["weekday"],
                values: ["1", "2"],
              },
            ],
          },
        ],
        rules: [],
      });
    });

    it("rejects an unknown combinator, even one nested deeply", () => {
      expect.hasAssertions();

      expect(() =>
        service.parse({
          combinator: "and",
          groups: [{ combinator: "xor", rules: [] }],
        }),
      ).toThrow(/combinator/u);
    });

    it("rejects a rule with no filter operator", () => {
      expect.hasAssertions();

      expect(() =>
        service.parse({
          combinator: "and",
          rules: [{ path: ["text"], values: ["mars"] }],
        }),
      ).toThrow(/filterOperator/u);
    });
  });

  describe("read", () => {
    it("sanitizes, parses, and reads bounding and overlap date ranges", async () => {
      expect.hasAssertions();

      const index = await INDEX;
      const explicit = service.read(
        {
          combinator: EventFilterCombinator.AND,
          rules: [
            {
              filterOperator: FilterOperator.BETWEEN,
              path: ["date"],
              values: ["2026-03-01", "2026-03-02"],
            },
          ],
        },
        index,
      );
      const startOnly = service.read(
        {
          combinator: EventFilterCombinator.AND,
          rules: [
            {
              filterOperator: FilterOperator.HAS_ANY_OF,
              path: [],
              values: ["month_2026_03"],
            },
          ],
        },
        index,
      );
      const empty = service.read(undefined, index);

      expect(explicit.dates).toStrictEqual(["2026-03-01", "2026-03-02"]);
      expect(explicit.overlapDates).toStrictEqual(["2026-03-01", "2026-03-02"]);
      expect(startOnly.dates).toStrictEqual(["2026-03-01", "2026-03-31"]);
      expect(startOnly.overlapDates).toBeNull();
      expect(empty).toStrictEqual({
        dates: null,
        filter: null,
        overlapDates: null,
      });
    });
  });
});
