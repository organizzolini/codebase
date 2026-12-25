import { keepRequired } from "../../../../../query-link/query-link.utilities";
import { TEXT_OPERATORS } from "../../../arrangement-strips/components/filter-strip/components/text-panel/text-panel.constants";

import {
  DEFAULT_OPERATORS,
  NEGATED_PREFIX,
  NUMBER_COMPARISONS,
  NUMBER_NEGATIVES,
} from "./value-panel.constants";

import type { QueryFilterRule, QueryState } from "../../../../query-bar.types";
import type { Attribute, AttributeChoice } from "../../attribute-menu.types";

// 🌎 Public Functions

/** The listed comparisons, their negatives, and the one a rule makes. */
export function listChoices(
  { operators, valueType }: Attribute,
  rule: QueryFilterRule | undefined,
): { choices: AttributeChoice[]; held: string | undefined } {
  const held = rule === undefined ? undefined : toChoice(rule);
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

  return { choices, held };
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
  // Nothing to write and nothing to remove.
  if (next === undefined && rule === undefined) return query;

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

/** The choice naming a rule's comparison. */
function toChoice({ negated, operator }: QueryFilterRule): string {
  return negated === true ? `${NEGATED_PREFIX}${operator}` : operator;
}
