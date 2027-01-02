import {
  ANY_COMPARISONS,
  DEFAULT_OPERATORS,
  NEGATED_PREFIX,
  NUMBER_COMPARISONS,
  NUMBER_NEGATIVES,
  TEXT_OPERATORS,
  UPPER_BOUNDS,
} from "../../value-panel.constants";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../../../query-link/components/query-language/query-language.types";
import type {
  Attribute,
  AttributeComparison,
  AttributeIndex,
} from "../../../../attribute-menu.types";
import type { UseAttributeIndexResult } from "../../../attribute-index/hooks/use-attribute-index/use-attribute-index.types";
import type { UseValueComparisonsResult } from "./use-value-comparisons.types";

// 🧩 Hook

/**
 * Lists an attribute's comparisons, finds the rule typing its value and fills each box.
 */
export function useValueComparisons(): UseValueComparisonsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findTypedRule, listComparisons, toEnds };
}

// 🔏 Private Functions

/** The rule typing an attribute's value, in the filter named. */
function findTypedRule(
  index: AttributeIndex,
  query: QueryState,
  {
    either,
    isPickedRule,
    slug,
  }: Readonly<{
    either: string | undefined;
    isPickedRule: UseAttributeIndexResult["isPickedRule"];
    slug: string;
  }>,
): QueryFilterRule | undefined {
  // A rule of its values alone picks them, rather than typing one.
  return query.filtering?.rules.find(
    (rule) =>
      rule.field === slug &&
      rule.either === either &&
      !isPickedRule(index, rule),
  );
}

/** The listed comparisons, their negatives, any and no value, and the one a rule makes. */
function listComparisons(
  { operators, valueType }: Pick<Attribute, "operators" | "valueType">,
  rule: QueryFilterRule | undefined,
): { comparisons: AttributeComparison[]; held: string | undefined } {
  const held =
    rule === undefined
      ? undefined
      : `${rule.negated === true ? NEGATED_PREFIX : ""}${rule.operator}`;
  const isText = valueType === "TEXT";
  const isDay = valueType === "DATE" || valueType === "PERIOD";
  const allowed = new Set<string>(
    operators ?? DEFAULT_OPERATORS[isText ? "text" : "number"],
  );
  const comparisons: AttributeComparison[] = [];

  for (const listed of isText ? TEXT_OPERATORS : NUMBER_COMPARISONS) {
    const { name, operator } = listed;
    const isRanged = "isRanged" in listed;

    // Days are picked as a span, which only two-ended comparisons take.
    if (!allowed.has(operator) || (isDay && !isRanged)) continue;

    comparisons.push({
      condition: { operator },
      isRanged,
      label: name,
      value: operator,
    });

    // Text comparisons name their own negatives.
    const offered = isText
      ? "negatedName" in listed
        ? listed.negatedName
        : undefined
      : NUMBER_NEGATIVES[operator];
    const negated = `${NEGATED_PREFIX}${operator}`;

    // A link may negate an operator that offers no negative.
    if (offered !== undefined || held === negated) {
      const label = offered ?? name.replace(/^is\b/u, "is not");

      comparisons.push({
        condition: { negated: true, operator },
        isRanged,
        label: label === name ? `not ${name}` : label,
        value: negated,
      });
    }
  }

  return {
    comparisons: allowed.has("ANY")
      ? [...comparisons, ...ANY_COMPARISONS]
      : comparisons,
    held,
  };
}

/** What each box of a comparison starts with: an upper bound is a range's far end. */
function toEnds(
  values: readonly string[],
  { condition, isRanged }: AttributeComparison,
  rule: QueryFilterRule | undefined,
): readonly string[] {
  const [from = "", to = ""] = values;

  if (!isRanged) {
    return [UPPER_BOUNDS.has(condition.operator) ? to || from : from || to];
  }

  const wasUpper = rule !== undefined && UPPER_BOUNDS.has(rule.operator);

  return values.length === 1 && wasUpper ? ["", from] : values;
}
