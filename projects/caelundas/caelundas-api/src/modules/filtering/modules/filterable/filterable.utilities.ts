import { TAG_FIELD_PREFIX } from "../query-building/event-filter-fields.constants";

import type { EventFilterRuleEntity } from "../rules/event-filter-rule.entities";
import type { EventFilterGroupEntity } from "../rules/event-filter.entities";

// 🔏 Private Functions

/**
 * The filter without the tags a menu leaves out: a rule left with none of its values is dropped, silently.
 */
export function sanitizeFilter(
  filter: EventFilterGroupEntity | null | undefined,
  blocked: ReadonlySet<string>,
): EventFilterGroupEntity | null | undefined {
  if (filter === null || filter === undefined || blocked.size === 0) {
    return filter;
  }

  const rules: EventFilterRuleEntity[] = [];
  const groups: EventFilterGroupEntity[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const rule of filter.rules ?? []) {
    const kept = keepRule(rule, blocked);

    if (kept !== undefined) {
      rules.push(kept);
    }
  }

  for (const group of filter.groups ?? []) {
    const kept = sanitizeFilter(group, blocked);

    if (kept !== null && kept !== undefined) {
      groups.push(kept);
    }
  }

  return { combinator: filter.combinator, groups, rules };
}

// 🌎 Public Functions

/**
 * A tag rule without the tags a menu leaves out, or nothing when it had values and none are left.
 */
function keepRule(
  rule: EventFilterRuleEntity,
  blocked: ReadonlySet<string>,
): EventFilterRuleEntity | undefined {
  const values = rule.values ?? [];

  if (
    !rule.path.join(".").startsWith(TAG_FIELD_PREFIX) ||
    values.length === 0
  ) {
    return rule;
  }

  const kept: string[] = [];

  for (const value of values) {
    if (!blocked.has(value)) {
      kept.push(value);
    }
  }

  return kept.length === 0
    ? undefined
    : {
        ...(rule.negated === undefined ? {} : { negated: rule.negated }),
        operator: rule.operator,
        path: rule.path,
        values: kept,
      };
}
