import { nameOf, toEditedValues } from "../../../../query-bar.utilities";

import { TEXT_OPERATORS } from "./text-panel.constants";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryFilterRule,
  QueryOperator,
} from "../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";

// 🌎 Public Functions

/** Whether a rule compares text: IS picks options where there are any. */
export function isTextRule(
  { field, operator }: QueryFilterRule,
  attributes: readonly QueryAttribute[],
): boolean {
  if (operator !== "IS") return operator !== "BETWEEN";

  for (const { continuous, discrete, slug } of attributes) {
    if (slug === field) {
      return discrete === undefined && continuous?.kind === "text";
    }
  }

  return false;
}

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

/** The operator button: each offered operator, and its negative if any. */
export function toOperatorSegment(
  rule: QueryFilterRule,
  context: FilterFacetContext,
  offered: readonly QueryOperator[],
): QueryFacetSegmentModel {
  const { index, onRules, rules } = context;
  const items: { label: string; value: string }[] = [];
  const choices = new Map<string, QueryFilterRule>();
  const { negated, ...plain } = rule;
  let label = "";

  for (const { name, negatedName, operator } of TEXT_OPERATORS) {
    if (operator === rule.operator) {
      // A link may negate an operator that offers no negative.
      label = negated === true ? (negatedName ?? `not ${name}`) : name;
    }

    if (!offered.includes(operator)) continue;

    items.push({ label: name, value: operator });
    choices.set(operator, { ...plain, operator });

    if (negatedName !== undefined) {
      items.push({ label: negatedName, value: `not:${operator}` });
      choices.set(`not:${operator}`, { ...plain, negated: true, operator });
    }
  }

  const replace = (value: string): QueryFilterRule[] => {
    const next = [...rules];

    next.splice(index, 1, choices.get(value) ?? rule);

    return next;
  };

  return {
    key: "operator",
    label,
    menu: {
      items,
      limit: context.toLimit(replace),
      multiple: false,
      onValueChange: ([next]) => {
        if (next !== undefined) onRules(replace(next));
      },
      value: [negated === true ? `not:${rule.operator}` : rule.operator],
    },
  };
}

/** A text rule's facet: its attribute, operator and value buttons. */
export function toTextFacet(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onRules, options, rules } = context;
  const attribute = catalog.attributes.find(
    (entry) => entry.slug === rule.field,
  );
  const name = nameOf(catalog.attributes, rule.field);
  // A first value adds parts, which a full filter has no room for.
  const limit = context.toLimit((value) => [
    ...rules.slice(0, index),
    { ...rule, values: [value] },
    ...rules.slice(index + 1),
  ]);
  const isFirst = rule.values.join("").trim() === "";
  const blocked =
    isFirst && limit?.blocks("any") === true ? limit.reason : undefined;

  return {
    key: JSON.stringify(rule),
    label: name,
    menu: context.toMenu(rule, context),
    options: {
      ...options,
      onAnother: () => {
        const next: QueryFilterRule[] = [...rules];

        next.splice(index + 1, 0, { ...rule, values: [] });
        onRules(next);
      },
    },
    segments: [
      toOperatorSegment(rule, context, listTextOperators(attribute)),
      toValueSegment(rule, context, { blocked, label: `${name} value` }),
    ],
  };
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

/** The value button, which edits the first value and keeps any others. */
export function toValueSegment(
  rule: QueryFilterRule,
  context: FilterFacetContext,
  panel: Readonly<{ blocked: string | undefined; label: string }>,
): QueryFacetSegmentModel {
  const { index, onRules, renderTextPanel, rules } = context;
  const written: string[] = [];

  for (const value of rule.values) {
    if (value.trim() !== "") written.push(value);
  }

  const [first = "", ...others] = written;
  const count = others.length === 0 ? "" : ` +${others.length}`;

  return {
    key: "value",
    label: first === "" ? "Any value" : `${first}${count}`,
    panel: (close) =>
      renderTextPanel({
        ...panel,
        onApply: (typed) => {
          close();

          const values = toEditedValues(rule.values, typed);

          // Applying what is there would only turn the page back.
          if (typed === first || (first === "" && values.length === 0)) return;

          const next = [...rules];
          const kept = values.length === 0 ? [] : [{ ...rule, values }];

          next.splice(index, 1, ...kept);
          onRules(next);
        },
        value: first,
      }),
    title: others.length === 0 ? undefined : written.join(", "),
  };
}

// 🔏 Private Functions
