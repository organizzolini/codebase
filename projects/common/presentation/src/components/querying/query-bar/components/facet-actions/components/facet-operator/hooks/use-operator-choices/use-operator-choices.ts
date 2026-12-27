import { useMemo } from "react";

import { useAttributeIndex } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useValueComparisons } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons";
import {
  NEGATED_PREFIX,
  UPPER_BOUNDS,
} from "../../../../../attribute-menu/components/value-panel/value-panel.constants";
import { PICKING_WORDS } from "../../../../facet-actions.constants";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";
import type {
  Attribute,
  AttributeComparison,
  AttributeIndex,
} from "../../../../../attribute-menu/attribute-menu.types";
import type { UseAttributeIndexResult } from "../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { UseValueComparisonsResult } from "../../../../../attribute-menu/components/value-panel/hooks/use-value-comparisons/use-value-comparisons.types";
import type { FacetChoice, FacetPlace } from "../../../../facet-actions.types";
import type { UseOperatorChoicesResult } from "./use-operator-choices.types";

// 🧩 Hook

/**
 * Lists the operators or grouping steps a facet offers.
 */
export function useOperatorChoices(): UseOperatorChoicesResult {
  // 🪝 Hooks
  const { isPickedRule } = useAttributeIndex();
  const { listComparisons } = useValueComparisons();

  // 🏗 Setup

  // 💪 Handlers
  const listChoices = useMemo(
    () => makeListChoices(isPickedRule, listComparisons),
    [isPickedRule, listComparisons],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { listChoices };
}

// 🔏 Private Functions

/** A group level's steps, each grouping by it in place of the old one. */
function listSteps(
  { attributes, steps }: AttributeIndex,
  query: QueryState,
  at: number,
): FacetChoice[] {
  const { levels = [] } = query.grouping ?? {};
  const level = levels[at] ?? "";
  const offered =
    attributes.get(steps.get(level) ?? level)?.groupingSteps ?? [];
  const choices: FacetChoice[] = [];

  for (const { name, slug } of offered.length > 1 ? offered : []) {
    const isHeld = slug === level;
    const stepped = [...levels];
    stepped[at] = slug;
    const next = isHeld ? query : { ...query, grouping: { levels: stepped } };

    choices.push({ isHeld, label: name, next, value: slug });
  }

  return choices;
}

/**
 * What a filter can compare by, or a group level step by, each with the query
 * it would make.
 */
function makeListChoices(
  isPickedRule: UseAttributeIndexResult["isPickedRule"],
  listComparisons: UseValueComparisonsResult["listComparisons"],
): (
  index: AttributeIndex,
  query: QueryState,
  { at, strip }: FacetPlace,
) => FacetChoice[] {
  return (
    index: AttributeIndex,
    query: QueryState,
    { at, strip }: FacetPlace,
  ): FacetChoice[] => {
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
      ? toPickingComparisons(attribute, rule, index.inputs.has(field))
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
  };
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
 * The comparisons over picked values. A whole filter offers any value and no
 * value, a typed attribute's picks neither; all of needs several.
 */
function toPickingComparisons(
  { isMultivalued, operators }: Pick<Attribute, "isMultivalued" | "operators">,
  { operator: held }: QueryFilterRule,
  isTyped: boolean,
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
          ...(listed.has("ANY") && !isTyped ? (["ANY"] as const) : []),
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
