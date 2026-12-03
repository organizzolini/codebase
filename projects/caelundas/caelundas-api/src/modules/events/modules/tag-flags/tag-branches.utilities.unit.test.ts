import { describe, expect, it } from "vitest";

import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";

import { hasBranchRule, splitByBranch } from "./tag-branches.utilities";

import type { EventFilterRuleEntity } from "../filtering/modules/rules/event-filter-rule.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import type { TagBranches } from "./tag-flags.types";

const BRANCHES: TagBranches = new Map([
  [
    "sign",
    new Map([
      ["aries", "zodiac"],
      ["decan", "transit"],
      ["taurus", "zodiac"],
      ["transit", "transit"],
    ]),
  ],
]);

/** A group of rules under one combinator. */
function group(
  rules: EventFilterRuleEntity[],
  groups: EventFilterGroupEntity[] = [],
): EventFilterGroupEntity {
  return { combinator: EventFilterCombinator.OR, groups, rules };
}

/** An any-of rule on the Sign field. */
function rule(
  values: string[],
  extra: Partial<EventFilterRuleEntity> = {},
): EventFilterRuleEntity {
  return {
    operator: extra.operator ?? "is_any_of",
    path: extra.path ?? ["tag:sign"],
    values,
    ...(extra.negated === undefined ? {} : { negated: extra.negated }),
  };
}

describe(splitByBranch, () => {
  it("keeps the tags of each branch together as alternatives and requires every branch", () => {
    expect(
      splitByBranch(group([rule(["transit", "aries", "taurus"])]), BRANCHES),
    ).toStrictEqual({
      combinator: "or",
      groups: [
        {
          combinator: "and",
          groups: [],
          rules: [rule(["transit"]), rule(["aries", "taurus"])],
        },
      ],
      rules: [],
    });
  });

  it("leaves a rule whose tags share one branch, or that picks one tag, alone", () => {
    const filter = group([rule(["aries", "taurus"]), rule(["transit"])]);

    expect(splitByBranch(filter, BRANCHES)).toStrictEqual({
      combinator: filter.combinator,
      groups: [],
      rules: filter.rules,
    });
  });

  it("leaves negated rules, other operators and other fields alone", () => {
    const rules = [
      rule(["transit", "aries"], { negated: true }),
      rule(["transit", "aries"], { operator: "is_none_of" }),
      rule(["transit", "aries"], { path: ["weekday"] }),
    ];

    expect(splitByBranch(group(rules), BRANCHES).rules).toStrictEqual(rules);
  });

  it("splits the rules of nested groups too, and keeps a tag no branch is known for with the first", () => {
    const result = splitByBranch(
      group([], [group([rule(["transit", "aries", "unknown"])])]),
      BRANCHES,
    );

    expect(result.groups?.[0]?.groups?.[0]?.rules).toStrictEqual([
      rule(["transit", "unknown"]),
      rule(["aries"]),
    ]);
  });

  it("finds an any-of rule on several tags, in a nested group too", () => {
    expect(hasBranchRule(null)).toBe(false);
    expect(hasBranchRule(group([rule(["aries"])]))).toBe(false);
    expect(hasBranchRule(group([], [group([rule(["a", "b"])])]))).toBe(true);
  });

  it("copes with filters that omit rules or groups, and rules that omit values or a known field", () => {
    const bare: EventFilterGroupEntity = {
      combinator: EventFilterCombinator.AND,
    };

    expect(hasBranchRule(bare)).toBe(false);
    expect(splitByBranch(bare, BRANCHES)).toStrictEqual({
      combinator: EventFilterCombinator.AND,
      groups: [],
      rules: [],
    });

    const noValues: EventFilterRuleEntity = {
      operator: "is_any_of",
      path: ["tag:sign"],
    };

    expect(hasBranchRule(group([noValues]))).toBe(false);
    expect(splitByBranch(group([noValues]), BRANCHES).rules).toStrictEqual([
      noValues,
    ]);

    const otherField = rule(["a", "b"], { path: ["tag:planet"] });

    expect(splitByBranch(group([otherField]), BRANCHES).rules).toStrictEqual([
      otherField,
    ]);
  });

  it("carries an explicit false negation to each split rule", () => {
    const result = splitByBranch(
      group([rule(["transit", "aries"], { negated: false })]),
      BRANCHES,
    );

    expect(result.groups?.[0]?.rules).toStrictEqual([
      rule(["transit"], { negated: false }),
      rule(["aries"], { negated: false }),
    ]);
  });
});
