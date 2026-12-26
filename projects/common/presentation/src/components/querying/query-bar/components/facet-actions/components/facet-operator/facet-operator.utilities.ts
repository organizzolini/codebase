import {
  NEGATED_PREFIX,
  UPPER_BOUNDS,
} from "../../../attribute-menu/components/value-panel/value-panel.constants";
import { listComparisons } from "../../../attribute-menu/components/value-panel/value-panel.utilities";
import { PICKING_WORDS } from "../../facet-actions.constants";
import { isPickedRule } from "../facet-name/facet-name.utilities";

import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeComparison,
  AttributeIndex,
} from "../../../attribute-menu/attribute-menu.types";
import type { FacetChoice, FacetPlace } from "../../facet-actions.types";

// 🌎 Public Functions

/**
 * What a filter can compare by, or a group level step by, each with the query
 * it would make.
 */
export function listChoices(
  index: AttributeIndex,
  query: QueryState,
  { at, strip }: FacetPlace,
): FacetChoice[] {
  if (strip === "group") return listSteps(index, query, at);

  const choices: FacetChoice[] = [];
  const rules = query.filtering?.rules ?? [];
  const rule = rules[at];
  const field = rule?.field ?? "";
  // A step's ranges are only ever any of, or none of.
  const attribute = index.ranged.has(field)
    ? { isMultivalued: false, operators: ["IS"] }
    : index.attributes.get(field);

  if (strip !== "filter" || !rule || !attribute) return choices;

  const isPicked = rule.operator === "ANY" || isPickedRule(index, rule);
  const held = `${rule.negated === true ? NEGATED_PREFIX : ""}${rule.operator}`;
  const comparisons = isPicked
    ? toPickingComparisons(attribute, rule)
    : listComparisons(index.attributes.get(field) ?? {}, rule).comparisons;

  for (const comparison of comparisons) {
    const { label, value } = comparison;
    const isHeld = value === held;
    const next = isHeld
      ? query
      : toCompared(query, { at, rule, rules }, comparison);

    choices.push({ isHeld, label, next, value });
  }

  return choices;
}

// 🔏 Private Functions

/**
 * A group level's steps, each grouping by it in place without the old one's
 * headings' filters.
 */
function listSteps(
  { attributes, steps }: AttributeIndex,
  query: QueryState,
  at: number,
): FacetChoice[] {
  const { filters = [], levels = [] } = query.grouping ?? {};
  const level = levels[at] ?? "";
  const offered =
    attributes.get(steps.get(level) ?? level)?.groupingSteps ?? [];
  const kept: string[] = [];

  for (const filter of filters) {
    if (!filter.startsWith(`${level}/`)) kept.push(filter);
  }

  const choices: FacetChoice[] = [];

  for (const { name, slug } of offered.length > 1 ? offered : []) {
    const isHeld = slug === level;
    const stepped = [...levels];
    stepped[at] = slug;
    const grouping = {
      ...(kept.length === 0 ? {} : { filters: kept }),
      levels: stepped,
    };
    const next = isHeld ? query : { ...query, grouping };

    choices.push({ isHeld, label: name, next, value: slug });
  }

  return choices;
}

/** The query with a filter comparing another way, keeping what still means. */
function toCompared(
  query: QueryState,
  {
    at,
    rule,
    rules,
  }: { at: number; rule: QueryFilterRule; rules: readonly QueryFilterRule[] },
  {
    condition,
    isRanged,
  }: Omit<AttributeComparison, "isRanged"> & {
    isRanged?: boolean;
  },
): QueryState {
  const { negated: _negated, ...rest } = rule;
  const [from = "", to = ""] = rule.values;
  let { values } = rule;

  if (condition.operator === "ANY") {
    // What is picked or typed is no exception, so any value starts with none.
    if (rule.operator !== "ANY") values = [];
  } else if (isRanged !== undefined) {
    // A typed value. One that bounds from above is a range's far end.
    if (!from && !to) {
      values = [];
    } else if (!isRanged) {
      values = [UPPER_BOUNDS.has(condition.operator) ? to || from : from || to];
    } else if (values.length < 2) {
      values = UPPER_BOUNDS.has(rule.operator) ? ["", from] : [from, ""];
    }
  }

  const next = [...rules];
  next[at] = { ...rest, ...condition, values };

  return { ...query, filtering: { rules: next } };
}

/**
 * The comparisons over picked values. A whole filter offers only any value and
 * no value; all of needs records that hold several.
 */
function toPickingComparisons(
  { isMultivalued, operators }: Pick<Attribute, "isMultivalued" | "operators">,
  { operator: held }: QueryFilterRule,
): Omit<AttributeComparison, "isRanged">[] {
  const listed = new Set(operators ?? ["IS"]);
  const offered =
    held === "ANY"
      ? (["ANY"] as const)
      : ([
          ...(listed.has("IS") ? (["IS"] as const) : []),
          ...(listed.has("ALL_OF") && isMultivalued
            ? (["ALL_OF"] as const)
            : []),
          ...(listed.has("ANY") ? (["ANY"] as const) : []),
        ] as const);
  const comparisons: Omit<AttributeComparison, "isRanged">[] = [];

  for (const operator of offered) {
    for (const negated of [false, true]) {
      const value = `${negated ? NEGATED_PREFIX : ""}${operator}`;

      // "Is not all of" is a link's to hold, never offered.
      if (negated && operator === "ALL_OF") continue;

      comparisons.push({
        condition: negated ? { negated, operator } : { operator },
        label: PICKING_WORDS[value] ?? value,
        value,
      });
    }
  }

  return comparisons;
}
