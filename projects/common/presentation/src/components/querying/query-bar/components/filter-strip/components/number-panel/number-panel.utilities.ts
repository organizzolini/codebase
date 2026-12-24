import { createElement, type ReactElement } from "react";

import {
  NUMBER_OPERATOR_ORDER,
  NUMBER_OPERATORS,
} from "../../../../query-bar.constants";
import {
  toBlockedReason,
  toMoveMenu,
  toOperatorSegment,
  toRangeSegment,
} from "../../filter-strip.utilities";

import { NumberPanel } from "./number-panel";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
} from "../../../../../query-strip/query-strip.types";
import type {
  QueryCatalogField,
  QueryFilterRule,
  QueryNumberFilter,
} from "../../../../query-bar.types";
import type {
  FilterFacetContext,
  RangeFilterRule,
} from "../../filter-strip.types";

// 🌎 Public Functions

/** A field rule's facet: its field, then its range or comparison. */
export function toFieldFacet(
  rule: QueryNumberFilter | RangeFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const option = context.catalog.fields.find(
    (entry) => entry.slug === rule.field,
  );

  return {
    icon: option?.icon,
    key: JSON.stringify(rule),
    label: option?.name ?? rule.field,
    menu: toMoveMenu(rule, context),
    options: context.options,
    // Each builder is called from here, which keeps the call stacks shallow.
    segments:
      "values" in rule
        ? [
            toOperatorSegment(toComparison(rule, context, option), context),
            toValueSegment(rule, context, option),
          ]
        : [toRangeSegment(rule, context, option)],
  };
}

// 🔏 Private Functions

/** What a comparison's operator button offers, and the rules a pick makes. */
function toComparison(
  rule: QueryNumberFilter,
  context: FilterFacetContext,
  option: QueryCatalogField | undefined,
): Parameters<typeof toOperatorSegment>[0] {
  const { index, rules } = context;
  const items: { icon: ReactElement; label: string; value: string }[] = [];

  for (const value of NUMBER_OPERATOR_ORDER) {
    if (option?.operators?.includes(value) === true) {
      const { icon, name } = NUMBER_OPERATORS[value];

      items.push({ icon: createElement(icon), label: name, value });
    }
  }

  const toRules = ([next]: readonly string[]): readonly QueryFilterRule[] => {
    const operator = NUMBER_OPERATOR_ORDER.find((other) => other === next);

    return operator === undefined
      ? rules
      : [
          ...rules.slice(0, index),
          {
            field: rule.field,
            operator,
            values: rule.values.slice(0, NUMBER_OPERATORS[operator].count),
          },
          ...rules.slice(index + 1),
        ];
  };

  return {
    current: rule.operator,
    items,
    label: NUMBER_OPERATORS[rule.operator].name,
    toRules,
  };
}

/** A comparison's value button, asking for what it lacks. */
function toValueSegment(
  rule: QueryNumberFilter,
  context: FilterFacetContext,
  option: QueryCatalogField | undefined,
): QueryFacetSegmentModel {
  const { index, onRules, rules } = context;
  const { operator, values } = rule;
  const isShort = values.length < NUMBER_OPERATORS[operator].count;
  let label = "Enter...";

  if (values.length > 0) {
    label = `${values.join(" – ")}${isShort ? " – …" : ""}`;
  }

  return {
    key: "values",
    label,
    panel: (close) =>
      // Typed values are of one rule; a replaced one starts from its own.
      createElement(NumberPanel, {
        // Any values count the same, so two stand for those not yet typed.
        blocked: toBlockedReason({ ...rule, values: [0, 0] }, context),
        key: JSON.stringify(rule),
        limits: option,
        onApply: (next: readonly number[]) => {
          close();

          // Clearing the value removes the rule; one without any stays.
          if (next.length > 0 || values.length > 0) {
            const replaced = [...rules];

            replaced.splice(
              index,
              1,
              ...(next.length > 0 ? [{ ...rule, values: next }] : []),
            );
            onRules(replaced);
          }
        },
        rule,
      }),
  };
}
