import { BadRequestException } from "@nestjs/common";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { EventFilterCombinator } from "./event-filter-combinator.entities";
import { FilterOperator } from "./event-filter-rule.entities";
import { FilteringService } from "./filtering.service";
import { EventFilterCalendarFieldsService } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterTimeKeysService } from "./modules/event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "./modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "./modules/event-filter-values/event-filter-values.service";

import type { EventFilterGroup, EventFilterRule } from "./filtering.types";

const values = new EventFilterValuesService();
const service = new FilteringService(
  new EventFilterCalendarFieldsService(new EventFilterTimeKeysService(values)),
  values,
);

const MARS_KEY = "planet_mars";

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

    it.each(["2026-13-01", "2026-02-30", "2026-00-10"])(
      "refuses %s as a day of the window",
      (day) => {
        expect.hasAssertions();

        expect(() =>
          service.readDateRange(
            group("and", [rule("date", "between", [day, "2027-01-01"])]),
          ),
        ).toThrow(new BadRequestException(`${day} is not a calendar day.`));
      },
    );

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
              operator: "is_any_of",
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
              operator: "is_any_of",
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
              operator: "is_any_of",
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
              operator: "is_any_of",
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
              operator: "is_any_of",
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
              negated: true,
              operator: "is_any_of",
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
              operator: "is_any_of",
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
              operator: "is_any_of",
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
              operator: "is_any_of",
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
              operator: "is_any_of",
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
    it("parses and reads bounding and overlap date ranges", () => {
      expect.hasAssertions();

      const explicit = service.read({
        combinator: EventFilterCombinator.AND,
        rules: [
          {
            filterOperator: FilterOperator.BETWEEN,
            path: ["date"],
            values: ["2026-03-01", "2026-03-02"],
          },
        ],
      });
      const startOnly = service.read({
        combinator: EventFilterCombinator.AND,
        rules: [
          {
            filterOperator: FilterOperator.IS_ANY_OF,
            path: [],
            values: ["month_2026_03"],
          },
        ],
      });
      const empty = service.read(undefined);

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
