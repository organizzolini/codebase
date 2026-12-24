import { RANGE_PREFIX, TEXT_PREFIX } from "../../filter-strip.constants";
import { TEXT_OPERATORS } from "../text-panel/text-panel.constants";

import type { QueryMenuNode } from "../../../../../query-menu-tree/query-menu-tree.types";
import type { QueryMenuModel } from "../../../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryFilterRule,
  QueryOperator,
  QueryRangeFilter,
} from "../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";

// 🌎 Public Functions

/** The text operators an attribute offers, in the order offered. */
export function listTextOperators(
  attribute: QueryAttribute | undefined,
): QueryOperator[] {
  const offered: QueryOperator[] = [];

  if (attribute?.continuous?.kind !== "text") return offered;

  const { operators } = attribute.continuous;

  for (const { operator } of TEXT_OPERATORS) {
    // An attribute's IS picks its options, where it has any.
    const isPicked = operator === "IS" && attribute.discrete !== undefined;

    if (!isPicked && operators.includes(operator)) offered.push(operator);
  }

  return offered;
}

/** A rule picking options, negated for "is none of". */
export function toDiscreteRule(
  field: string,
  values: readonly string[],
  negated = false,
): QueryFilterRule {
  return { field, ...(negated ? { negated } : {}), operator: "IS", values };
}

/** A kind's branch, with no ellipsis: valueless rules mean nothing in bulk. */
export function toKindBranch(
  label: string,
  value: string,
  children: QueryMenuNode[],
): QueryMenuNode {
  for (const child of children) {
    if (child.children !== undefined) child.plain = true;
  }

  return { children, label, plain: true, value };
}

/** The menu that moves a rule to another attribute, valueless. */
export function toMoveMenu(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryMenuModel {
  const { index, onRules, rules, targets, texts } = context;
  let current = rule.field;

  if (rule.operator === "BETWEEN") {
    current = `${RANGE_PREFIX}${rule.field}`;
  } else if (texts.has(rule)) {
    current = `${TEXT_PREFIX}${rule.field}`;
  }

  return {
    items: targets,
    multiple: false,
    onValueChange: ([next]) => {
      if (next !== undefined && next !== current) {
        onRules(
          toReplacedRules(rules, index, toMovedRule(rule, next, context)),
        );
      }
    },
    value: [current],
  };
}

/** A range rule's bounds as the range panel takes them, `negated` as Outside. */
export function toRangeBounds({
  negated,
  values: [start = "", end = ""],
}: QueryFilterRule): QueryRangeFilter {
  return {
    ...(start === "" ? {} : { start: Number(start) }),
    ...(end === "" ? {} : { end: Number(end) }),
    ...(negated === true ? { outside: true } : {}),
  };
}

/** A range rule of the bounds, an open side written "" and Outside `negated`. */
export function toRangeRule(
  field: string,
  { end, outside, start }: QueryRangeFilter = {},
): QueryFilterRule {
  return {
    field,
    ...(outside === true ? { negated: true } : {}),
    operator: "BETWEEN",
    values: [String(start ?? ""), String(end ?? "")],
  };
}

/** The rules with the one at an index replaced. */
export function toReplacedRules(
  rules: readonly QueryFilterRule[],
  index: number,
  rule: QueryFilterRule,
): QueryFilterRule[] {
  const next = [...rules];

  next.splice(index, 1, rule);

  return next;
}

/** A valueless text rule, keeping the operator of one it replaces if offered. */
export function toTextRule(
  field: string,
  offered: readonly QueryOperator[],
  replaced?: QueryFilterRule,
): QueryFilterRule {
  const isKept = replaced !== undefined && offered.includes(replaced.operator);
  const operator = isKept ? replaced.operator : (offered[0] ?? "MATCHES");

  return {
    field,
    ...(isKept && replaced.negated === true ? { negated: true } : {}),
    operator,
    values: [],
  };
}

// 🔏 Private Functions

/** The valueless rule a move to a target leaves. */
function toMovedRule(
  rule: QueryFilterRule,
  target: string,
  { catalog, texts }: FilterFacetContext,
): QueryFilterRule {
  if (target.startsWith(RANGE_PREFIX)) {
    return toRangeRule(target.slice(RANGE_PREFIX.length));
  }

  if (target.startsWith(TEXT_PREFIX)) {
    const field = target.slice(TEXT_PREFIX.length);
    const attribute = catalog.attributes.find((entry) => entry.slug === field);

    return toTextRule(field, listTextOperators(attribute), rule);
  }

  const isPick = rule.operator === "IS" && !texts.has(rule);

  return toDiscreteRule(target, [], isPick && rule.negated === true);
}
