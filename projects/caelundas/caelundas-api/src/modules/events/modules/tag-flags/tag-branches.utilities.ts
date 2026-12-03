import {
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
} from "../filtering/modules/query-building/event-filter-fields.constants";
import { EventFilterCombinator } from "../filtering/modules/rules/event-filter-combinator.entities";

import type { EventFilterRuleEntity } from "../filtering/modules/rules/event-filter-rule.entities";
import type { EventFilterGroupEntity } from "../filtering/modules/rules/event-filter.entities";
import type { TagBranches } from "./tag-flags.types";

// 🌎 Public Functions

/**
 * Whether a filter holds a rule the branches could split, so they are only read when needed.
 */
export function hasBranchRule(
  filter: EventFilterGroupEntity | null | undefined,
): boolean {
  if (filter === null || filter === undefined) {
    return false;
  }

  for (const rule of filter.rules ?? []) {
    if (isBranchRule(rule)) {
      return true;
    }
  }

  for (const group of filter.groups ?? []) {
    if (hasBranchRule(group)) {
      return true;
    }
  }

  return false;
}

/**
 * The filter with each any-of rule on a tag field split by branch, the branch being the child of the field's root a tag sits under: a tag of one branch is an alternative to the others of it, and the branches all have to hold, so Transit with Aries and Taurus is transits of those signs, not every transit and every Aries.
 */
export function splitByBranch(
  filter: EventFilterGroupEntity,
  branches: TagBranches,
): EventFilterGroupEntity {
  const rules: EventFilterRuleEntity[] = [];
  const groups: EventFilterGroupEntity[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const rule of filter.rules ?? []) {
    const parts = isBranchRule(rule)
      ? groupByBranch(
          rule.values ?? [],
          branches.get(rule.path.join(".").slice(TAG_FIELD_PREFIX.length)),
        )
      : [];

    if (parts.length < 2) {
      rules.push(rule);
    } else {
      const split: EventFilterRuleEntity[] = [];

      for (const values of parts) {
        split.push({
          ...(rule.negated === undefined ? {} : { negated: rule.negated }),
          operator: rule.operator,
          path: rule.path,
          values,
        });
      }

      groups.push({
        combinator: EventFilterCombinator.AND,
        groups: [],
        rules: split,
      });
    }
  }

  for (const group of filter.groups ?? []) {
    groups.push(splitByBranch(group, branches));
  }

  return { combinator: filter.combinator, groups, rules };
}

// 🔏 Private Functions

/**
 * The branch each of a rule's tags belongs to, as groups of values in order; the tags no branch is known for join the first group, where they match nothing as before.
 */
function groupByBranch(
  values: readonly string[],
  branchOf: ReadonlyMap<string, string> | undefined,
): string[][] {
  const groups = new Map<string, string[]>();
  const unknown: string[] = [];

  for (const value of values) {
    const branch = branchOf?.get(value);

    if (branch === undefined) {
      unknown.push(value);
    } else {
      const group = groups.get(branch) ?? [];

      group.push(value);
      groups.set(branch, group);
    }
  }

  const grouped = [...groups.values()];

  if (grouped.length > 0) {
    grouped[0]?.push(...unknown);
  }

  return grouped;
}

/**
 * Whether a rule picks any of several tags of one tag field, which is the only kind the branches split.
 */
function isBranchRule(rule: EventFilterRuleEntity): boolean {
  return (
    rule.operator === TAG_OPERATORS.isAnyOf &&
    rule.negated !== true &&
    rule.path.join(".").startsWith(TAG_FIELD_PREFIX) &&
    (rule.values?.length ?? 0) > 1
  );
}
