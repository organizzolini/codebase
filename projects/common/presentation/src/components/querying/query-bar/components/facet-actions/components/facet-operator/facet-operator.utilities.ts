import { UPPER_BOUNDS } from "../../../attribute-menu/components/value-panel/value-panel.constants";
import { listChoices } from "../../../attribute-menu/components/value-panel/value-panel.utilities";
import { PICKING_WORDS } from "../../facet-actions.constants";

import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";
import type {
  Attribute,
  AttributeChoice,
  AttributeIndex,
} from "../../../attribute-menu/attribute-menu.types";
import type { FacetComparison, FacetPlace } from "../../facet-actions.types";

// 🌎 Public Functions

/**
 * What a filter can compare by, or a group level step by, each with the query
 * it would make.
 */
export function listComparisons(
  index: AttributeIndex,
  query: QueryState,
  { at, strip }: FacetPlace,
): FacetComparison[] {
  if (strip === "group") return listSteps(index, query, at);

  const comparisons: FacetComparison[] = [];
  const rule = query.filtering?.rules[at];
  const attribute = index.attributes.get(rule?.field ?? "");

  if (strip !== "filter" || !rule || !attribute) return comparisons;

  const isPicked =
    rule.operator === "ANY" ||
    (attribute.valueType ?? "CATEGORY") === "CATEGORY";
  const held = `${rule.negated === true ? "not:" : ""}${rule.operator}`;
  const choices = isPicked
    ? toPickingChoices(attribute, rule)
    : listChoices(attribute, rule).choices;

  for (const choice of choices) {
    const { label, value } = choice;
    const isHeld = value === held;
    const next = isHeld ? query : toCompared(query, at, choice);

    comparisons.push({ isHeld, label, next, value });
  }

  return comparisons;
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
): FacetComparison[] {
  const { filters = [], levels = [] } = query.grouping ?? {};
  const level = levels[at] ?? "";
  const offered =
    attributes.get(steps.get(level) ?? level)?.groupingSteps ?? [];
  const kept: string[] = [];

  for (const filter of filters) {
    if (!filter.startsWith(`${level}/`)) kept.push(filter);
  }

  const comparisons: FacetComparison[] = [];

  for (const { name, slug } of offered.length > 1 ? offered : []) {
    const isHeld = slug === level;
    const stepped = [...levels];
    stepped[at] = slug;
    const grouping = {
      ...(kept.length === 0 ? {} : { filters: kept }),
      levels: stepped,
    };
    const next = isHeld ? query : { ...query, grouping };

    comparisons.push({ isHeld, label: name, next, value: slug });
  }

  return comparisons;
}

/** The query with a filter comparing another way, keeping what still means. */
function toCompared(
  query: QueryState,
  at: number,
  {
    comparison,
    isRanged,
  }: Omit<AttributeChoice, "isRanged"> & {
    isRanged?: boolean;
  },
): QueryState {
  const rules = query.filtering?.rules ?? [];
  const rule = rules[at];

  if (rule === undefined) return query;

  const { negated: _negated, ...rest } = rule;
  const [from = "", to = ""] = rule.values;
  let { values } = rule;

  if (comparison.operator === "ANY") {
    // What is picked or typed is no exception, so any value starts with none.
    if (rule.operator !== "ANY") values = [];
  } else if (isRanged !== undefined) {
    // A typed value. One that bounds from above is a range's far end.
    if (!from && !to) {
      values = [];
    } else if (!isRanged) {
      values = [
        UPPER_BOUNDS.has(comparison.operator) ? to || from : from || to,
      ];
    } else if (values.length < 2) {
      values = UPPER_BOUNDS.has(rule.operator) ? ["", from] : [from, ""];
    }
  }

  const next = [...rules];
  next[at] = { ...rest, ...comparison, values };

  return { ...query, filtering: { rules: next } };
}

/**
 * The comparisons over picked values. A whole filter offers only any value and
 * no value; all of needs records that hold several.
 */
function toPickingChoices(
  { isMultivalued, operators }: Attribute,
  { operator: held }: QueryFilterRule,
): Omit<AttributeChoice, "isRanged">[] {
  const listed = new Set(operators ?? ["IS"]);
  const offered =
    held === "ANY"
      ? (["ANY"] as const)
      : ([
          ...(listed.has("IS") ? (["IS"] as const) : []),
          ...(listed.has("ALL_OF") && isMultivalued === true
            ? (["ALL_OF"] as const)
            : []),
          ...(listed.has("ANY") ? (["ANY"] as const) : []),
        ] as const);
  const choices: Omit<AttributeChoice, "isRanged">[] = [];

  for (const operator of offered) {
    for (const negated of [false, true]) {
      const value = `${negated ? "not:" : ""}${operator}`;

      // "Is not all of" is a link's to hold, never offered.
      if (negated && operator === "ALL_OF") continue;

      choices.push({
        comparison: negated ? { negated, operator } : { operator },
        label: PICKING_WORDS[value] ?? value,
        value,
      });
    }
  }

  return choices;
}
