import { describe, expect, it } from "vitest";

import { DEFAULT_FILTER_OPERATOR_LABELS } from "@codebase/presentation";

import {
  fieldRule,
  filterGroup,
  tagRule,
} from "../../../../../../../../testing/event-filters";

import { FILTER_OPERATORS } from "./event-filter-input.constants";
import {
  toEventFilterInput,
  withDateRule,
} from "./event-filter-input.utilities";

import type {
  EventFilterGroupInput,
  EventFilterRuleInput,
  FilterOperator,
} from "../../../../../../../graphql/generated/operations";

// A record over the generated type: the API's enum gaining or losing a member
// fails to compile here until the list is brought up to date.
const API_OPERATORS: Readonly<Record<FilterOperator, true>> = {
  BETWEEN: true,
  CONTAINS: true,
  EQ: true,
  GT: true,
  GTE: true,
  HAS_ALL_OF: true,
  HAS_ANY_OF: true,
  IS_ANY_OF: true,
  IS_NONE_OF: true,
  LT: true,
  LTE: true,
  NEQ: true,
  NOT_BETWEEN: true,
  NOT_CONTAINS: true,
};

describe(toEventFilterInput, () => {
  it("writes nothing for an empty tree or none", () => {
    expect(toEventFilterInput(filterGroup("and"))).toBeNull();
    expect(toEventFilterInput(undefined)).toBeNull();
  });

  it("writes one has-any-of rule over two branches of a root, unsplit", () => {
    expect(
      toEventFilterInput(
        filterGroup(
          "and",
          tagRule("body", "has_any_of", ["planet", "asteroid"]),
        ),
      ),
    ).toStrictEqual({
      combinator: "AND",
      rules: [
        {
          filterOperator: "HAS_ANY_OF",
          path: ["tag:tag-body"],
          values: ["tag-planet", "tag-asteroid"],
        },
      ],
    });
  });

  it("writes a group's rules with the combinator in capitals and values as text", () => {
    expect(
      toEventFilterInput(
        filterGroup(
          "or",
          tagRule("body", "is_any_of", ["mars"]),
          fieldRule("hour", "between", [22, 23]),
          fieldRule("duration-minutes", "gt", 90),
          fieldRule("text", "contains", "ingress"),
        ),
      ),
    ).toStrictEqual({
      combinator: "OR",
      rules: [
        {
          filterOperator: "IS_ANY_OF",
          path: ["tag:tag-body"],
          values: ["tag-mars"],
        },
        { filterOperator: "BETWEEN", path: ["hour"], values: ["22", "23"] },
        { filterOperator: "GT", path: ["duration-minutes"], values: ["90"] },
        { filterOperator: "CONTAINS", path: ["text"], values: ["ingress"] },
      ],
    });
  });

  it("splits nested groups from rules and keeps a negation", () => {
    expect(
      toEventFilterInput(
        filterGroup(
          "and",
          filterGroup("or", tagRule("body", "is_any_of", ["sun"])),
          {
            ...tagRule("aspect", "is_any_of", ["simple"]),
            negated: true,
          },
        ),
      ),
    ).toStrictEqual({
      combinator: "AND",
      groups: [
        {
          combinator: "OR",
          rules: [
            {
              filterOperator: "IS_ANY_OF",
              path: ["tag:tag-body"],
              values: ["tag-sun"],
            },
          ],
        },
      ],
      rules: [
        {
          filterOperator: "IS_ANY_OF",
          negated: true,
          path: ["tag:tag-aspect"],
          values: ["tag-simple"],
        },
      ],
    });
  });

  it("leaves out the rules that are not finished, and the groups they empty", () => {
    const unfinished = filterGroup(
      "and",
      fieldRule("tag:tag-body", "", ["tag-mars"]),
      fieldRule("tag:tag-body", "bogus", ["tag-mars"]),
      fieldRule("tag:tag-body", "constructor", ["tag-mars"]),
      fieldRule("tag:tag-body", "__proto__", ["tag-mars"]),
      fieldRule("tag:tag-body", "is_any_of", []),
      fieldRule("tag:tag-body", "is_any_of", undefined),
      fieldRule("tag:tag-body", "is_any_of", [null]),
      fieldRule("hour", "between", [22, null]),
      fieldRule("text", "contains", ""),
      filterGroup("or"),
    );

    expect(toEventFilterInput(unfinished)).toBeNull();
    expect(
      toEventFilterInput(
        filterGroup(
          "or",
          fieldRule("tag:tag-body", "is_any_of", []),
          tagRule("body", "is_any_of", ["saturn"]),
        ),
      ),
    ).toStrictEqual({
      combinator: "OR",
      rules: [
        {
          filterOperator: "IS_ANY_OF",
          path: ["tag:tag-body"],
          values: ["tag-saturn"],
        },
      ],
    });
  });

  it("writes a lone rule as a group of one", () => {
    expect(
      toEventFilterInput(tagRule("body", "is_none_of", ["moon"])),
    ).toStrictEqual({
      combinator: "AND",
      rules: [
        {
          filterOperator: "IS_NONE_OF",
          path: ["tag:tag-body"],
          values: ["tag-moon"],
        },
      ],
    });
  });

  it("writes a group that holds only nested groups with no rules of its own", () => {
    expect(
      toEventFilterInput(
        filterGroup(
          "or",
          filterGroup("and", tagRule("body", "is_any_of", ["sun"])),
        ),
      ),
    ).toStrictEqual({
      combinator: "OR",
      groups: [
        {
          combinator: "AND",
          rules: [
            {
              filterOperator: "IS_ANY_OF",
              path: ["tag:tag-body"],
              values: ["tag-sun"],
            },
          ],
        },
      ],
    });
  });

  it("names the operators the API's enum offers, once each", () => {
    expect(Object.values(FILTER_OPERATORS).toSorted()).toStrictEqual(
      Object.keys(API_OPERATORS).toSorted(),
    );
  });

  it("names each operator as the vendored ReUI filters catalog does", () => {
    for (const [name, operator] of Object.entries(FILTER_OPERATORS)) {
      expect(DEFAULT_FILTER_OPERATOR_LABELS).toHaveProperty(name);
      expect(operator).toBe(name.toUpperCase());
    }
  });

  describe(withDateRule, () => {
    const DAYS: [string, string] = ["2026-12-01", "2026-12-31"];
    const DATE: EventFilterRuleInput = {
      filterOperator: "BETWEEN",
      path: ["date"],
      values: [...DAYS],
    };

    it("leads a filter's rules with the layout's days, or stands alone without one", () => {
      const hour: EventFilterRuleInput = {
        filterOperator: "EQ",
        path: ["hour"],
        values: ["5"],
      };

      expect(withDateRule(null, DAYS)).toStrictEqual({
        combinator: "AND",
        rules: [DATE],
      });
      expect(
        withDateRule({ combinator: "AND", rules: [hour] }, DAYS),
      ).toStrictEqual({ combinator: "AND", rules: [DATE, hour] });
    });

    it("keeps no date rule of the link's own, which would narrow the events below the range the page shows", () => {
      const link: EventFilterRuleInput = {
        filterOperator: "BETWEEN",
        path: ["date"],
        values: ["2026-12-01", "2026-12-15"],
      };
      const hour: EventFilterRuleInput = {
        filterOperator: "EQ",
        path: ["hour"],
        values: ["5"],
      };

      expect(
        withDateRule({ combinator: "AND", rules: [link, hour] }, DAYS),
      ).toStrictEqual({ combinator: "AND", rules: [DATE, hour] });
      expect(
        withDateRule({ combinator: "AND", rules: [link] }, DAYS),
      ).toStrictEqual({ combinator: "AND", rules: [DATE] });
    });

    it("nests an OR beneath the AND that holds the days", () => {
      const hour: EventFilterRuleInput = {
        filterOperator: "EQ",
        path: ["hour"],
        values: ["5"],
      };
      const or: EventFilterGroupInput = { combinator: "OR", rules: [hour] };

      expect(withDateRule(or, DAYS)).toStrictEqual({
        combinator: "AND",
        groups: [or],
        rules: [DATE],
      });
    });
  });
});
