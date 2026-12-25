import { keepRequired } from "../../../../../query-link/query-link.utilities";
import { TEXT_OPERATORS } from "../../../arrangement-strips/components/filter-strip/components/text-panel/text-panel.constants";

import {
  ANY_CHOICES,
  DEFAULT_OPERATORS,
  NEGATED_PREFIX,
  NUMBER_COMPARISONS,
  NUMBER_NEGATIVES,
  UPPER_BOUNDS,
} from "./value-panel.constants";

import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";
import type { Attribute, AttributeChoice } from "../../attribute-menu.types";

// 🌎 Public Functions

/** The listed comparisons, their negatives, any and no value, and the one a rule makes. */
export function listChoices(
  { operators, valueType }: Pick<Attribute, "operators" | "valueType">,
  rule: QueryFilterRule | undefined,
): { choices: AttributeChoice[]; held: string | undefined } {
  const held =
    rule === undefined
      ? undefined
      : `${rule.negated === true ? NEGATED_PREFIX : ""}${rule.operator}`;
  const isText = valueType === "TEXT";
  const isDay = valueType === "DATE" || valueType === "PERIOD";
  const allowed = new Set<string>(
    operators ?? DEFAULT_OPERATORS[isText ? "text" : "number"],
  );
  const choices: AttributeChoice[] = [];

  for (const comparison of isText ? TEXT_OPERATORS : NUMBER_COMPARISONS) {
    const { name, operator } = comparison;
    const isRanged = "isRanged" in comparison;

    // Days are picked as a span, which only two-ended comparisons take.
    if (!allowed.has(operator) || (isDay && !isRanged)) continue;

    choices.push({
      comparison: { operator },
      isRanged,
      label: name,
      value: operator,
    });

    // Text comparisons name their own negatives.
    const offered = isText
      ? "negatedName" in comparison
        ? comparison.negatedName
        : undefined
      : NUMBER_NEGATIVES[operator];
    const negated = `${NEGATED_PREFIX}${operator}`;

    // A link may negate an operator that offers no negative.
    if (offered !== undefined || held === negated) {
      const label = offered ?? name.replace(/^is\b/u, "is not");

      choices.push({
        comparison: { negated: true, operator },
        isRanged,
        label: label === name ? `not ${name}` : label,
        value: negated,
      });
    }
  }

  return {
    choices: allowed.has("ANY") ? [...choices, ...ANY_CHOICES] : choices,
    held,
  };
}

/** What each box of a choice starts with: an upper bound is a range's far end. */
export function toEnds(
  values: readonly string[],
  { comparison, isRanged }: AttributeChoice,
  rule: QueryFilterRule | undefined,
): readonly string[] {
  const [from = "", to = ""] = values;

  if (!isRanged) {
    return [UPPER_BOUNDS.has(comparison.operator) ? to || from : from || to];
  }

  const wasUpper = rule !== undefined && UPPER_BOUNDS.has(rule.operator);

  return values.length === 1 && wasUpper ? ["", from] : values;
}

/**
 * The query with an attribute's rule replaced, added or, with none, removed. A
 * required filter is never removed.
 */
export function toWrittenQuery(
  query: QueryState,
  {
    isRequired,
    next,
    rule,
  }: {
    isRequired: boolean;
    next: QueryFilterRule | undefined;
    rule: QueryFilterRule | undefined;
  },
): QueryState {
  // Nothing to write, and nothing to remove: any value stands until replaced.
  if (next === undefined && (!rule || rule.operator === "ANY")) return query;

  const rules = query.filtering?.rules ?? [];
  const written = [...rules];
  const at = rule === undefined ? -1 : rules.indexOf(rule);

  written.splice(
    at === -1 ? rules.length : at,
    at === -1 ? 0 : 1,
    ...(next === undefined ? [] : [next]),
  );

  const kept = keepRequired(
    written,
    rules,
    new Set(isRequired && rule !== undefined ? [rule] : []),
  );

  return kept === rules ? query : { ...query, filtering: { rules: kept } };
}

// 🔏 Private Functions
