import { NUMBER_OPERATORS } from "../../../../../../../../query-bar.constants";
import { TEXT_OPERATORS } from "../../text-panel.constants";
import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../../../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryFilterRule,
  QueryOperator,
} from "../../../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../../../filter-strip.types";
import { useQueryCatalog } from "../../../../../../../../hooks/use-query-catalog/use-query-catalog";
import { useMoveMenu } from "../../../move-menu/hooks/use-move-menu/use-move-menu";
import type { UseQueryCatalogResult } from "../../../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import type { UseMoveMenuResult } from "../../../move-menu/hooks/use-move-menu/use-move-menu.types";
import { useCallback } from "react";
import type { UseTextFacetResult } from "./use-text-facet.types";

// 🧩 Hook

/**
 * DOC:use-text-facet
 */
export function useTextFacet(): UseTextFacetResult {
  // 🪝 Hooks
  const { nameOf } = useQueryCatalog();
  const { listTextOperators, toMoveMenu } = useMoveMenu();

  // 🏗 Setup

  // 💪 Handlers
  const toTextFacet = useCallback(
    (rule: QueryFilterRule, context: FilterFacetContext): QueryFacetModel =>
      toTextFacetUsing(listTextOperators, nameOf, toMoveMenu, rule, context),
    [listTextOperators, nameOf, toMoveMenu],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isTextRule,
    toEditedValues,
    toOperatorSegment,
    toTextFacet,
    toValueSegment,
  };
}

// 🔏 Private Functions

/** Whether a rule compares text: IS picks options where there are any. */
function isTextRule(
  { field, operator }: QueryFilterRule,
  attributes: readonly QueryAttribute[],
): boolean {
  if (operator !== "IS") return !Object.hasOwn(NUMBER_OPERATORS, operator);

  for (const { continuous, discrete, slug } of attributes) {
    if (slug === field) {
      return discrete === undefined && continuous?.kind === "text";
    }
  }

  return false;
}

/**
 * A rule's values with its first one edited: blank ones are skipped, the rest
 * kept, and a blank edit removes only the first.
 */
function toEditedValues(values: readonly string[], typed: string): string[] {
  const written: string[] = [];

  for (const value of values) {
    if (value.trim() !== "") written.push(value);
  }

  const [, ...others] = written;

  return typed.trim() === "" ? others : [typed, ...others];
}

/** The operator button: each offered operator, and its negative if any. */
function toOperatorSegment(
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

  const replace = ([value = ""]: readonly string[]): QueryFilterRule[] => {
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
        if (next !== undefined) onRules(replace([next]));
      },
      value: [negated === true ? `not:${rule.operator}` : rule.operator],
    },
  };
}

/** A text rule's facet: its attribute, operator and value buttons. */
function toTextFacetUsing(
  listTextOperators: UseMoveMenuResult["listTextOperators"],
  nameOf: UseQueryCatalogResult["nameOf"],
  toMoveMenu: UseMoveMenuResult["toMoveMenu"],
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onRules, options, rules } = context;
  const attribute = catalog.attributes.find(
    (entry) => entry.slug === rule.field,
  );
  const name = nameOf(catalog.attributes, rule.field);
  // A first value adds parts, which a full filter has no room for.
  const limit = context.toLimit(([value = ""]) => [
    ...rules.slice(0, index),
    { ...rule, values: [value] },
    ...rules.slice(index + 1),
  ]);
  const isFirst = rule.values.join("").trim() === "";
  const blocked =
    isFirst && limit?.blocks(["any"]) === true ? limit.reason : undefined;

  return {
    icon: attribute?.icon,
    key: JSON.stringify(rule),
    label: name,
    menu: toMoveMenu(rule, context),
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

/** The value button, which edits the first value and keeps any others. */
function toValueSegment(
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
