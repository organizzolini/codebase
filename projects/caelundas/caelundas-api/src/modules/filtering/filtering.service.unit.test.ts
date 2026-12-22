import { describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { createTagIndex } from "../../../testing/tags/tag-index";

import { FilteringService } from "./filtering.service";
import { EventFilterCalendarFieldsService } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "./modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "./modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "./modules/event-filter-values/event-filter-values.service";
import { EventFilterCombinator } from "./modules/filterable/event-filter-combinator.entities";
import { FilterOperator } from "./modules/filterable/event-filter-rule.entities";
import { FilterableService } from "./modules/filterable/filterable.service";

import type { TagIndex } from "../tags/tags.types";
import type { EventFilterGroup, EventFilterRule } from "./filtering.types";

const values = new EventFilterValuesService();
const filterable = {
  sanitize: vi.fn<(filter: unknown) => unknown>((filter) => filter),
} as unknown as FilterableService;
const service = new FilteringService(
  new EventFilterCalendarFieldsService(new EventFilterTimeKeysService(values)),
  filterable,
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

/** A group of rules, and groups when given. */
function group(
  combinator: "and" | "or",
  rules: EventFilterRule[],
  groups: EventFilterGroup[] = [],
): EventFilterGroup {
  return { combinator, groups, rules };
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
