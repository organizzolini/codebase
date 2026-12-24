import { createElement, type ReactElement } from "react";

import { NUMBER_OPERATORS } from "../../../../query-bar.constants";
import {
  countFilterNodes,
  findOption,
  isNumberOperator,
} from "../../../../query-bar.utilities";
import { toRangeFacet } from "../../filter-strip.utilities";
import { toMoveMenu, toReplacedRules } from "../move-menu/move-menu.utilities";

import { NumberPanel } from "./number-panel";

import type { QueryFacetModel } from "../../../../../query-strip/query-strip.types";
import type {
  QueryAttribute,
  QueryFilterRule,
  QueryNumberOperator,
  QueryRangeLimits,
} from "../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";

// 🌎 Public Functions

/** Whether a rule is worded: a number compared other than as a range. */
export function isComparison(
  { field, operator }: QueryFilterRule,
  attributes: readonly QueryAttribute[],
): boolean {
  if (operator !== "BETWEEN") return isNumberOperator(operator);

  return toComparing(attributes, field)?.operators !== undefined;
}

/** A numeric rule's facet: in words where offered, else its range. */
export function toNumericFacet(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  return isComparison(rule, context.catalog.attributes)
    ? toNumberFacet(rule, context)
    : toRangeFacet(rule, context);
}

// 🔏 Private Functions

/** Why no value can be applied to a comparison, when the cap says none. */
function toBlockedReason(
  rule: QueryFilterRule,
  { index, rules, toLimit }: FilterFacetContext,
): string | undefined {
  // Any values count the same, so two stand for those not yet typed.
  const filled = toReplacedRules(rules, index, { ...rule, values: ["0", "0"] });
  const cap =
    countFilterNodes(filled) > countFilterNodes(rules)
      ? toLimit(() => filled)
      : undefined;

  return cap?.blocks([rule.field]) === true ? cap.reason : undefined;
}

/** The limits and operators of a numeric attribute. */
function toComparing(
  attributes: readonly QueryAttribute[],
  field: string,
):
  | (QueryRangeLimits & {
      operators?: readonly QueryNumberOperator[] | undefined;
    })
  | undefined {
  // A loop rather than a callback keeps these call stacks shallow.
  for (const { continuous, slug } of attributes) {
    if (slug === field && continuous?.kind === "number") return continuous;
  }

  return undefined;
}

/** A comparison's facet: its attribute, operator and value buttons. */
function toNumberFacet(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onRules, options, rules } = context;
  const { field } = rule;
  const option = findOption(catalog.attributes, field);
  const limits = toComparing(catalog.attributes, field);
  // Always one here: the guard is what tells the type so.
  const current = isNumberOperator(rule.operator) ? rule.operator : "BETWEEN";
  const { count, name } = NUMBER_OPERATORS[current];
  const values = rule.values.filter((value) => value !== "");
  const items = toOperatorItems(limits?.operators ?? []);

  const toRules = ([next]: readonly string[]): QueryFilterRule[] => {
    const operator = limits?.operators?.find((other) => other === next);

    return operator === undefined
      ? [...rules]
      : toReplacedRules(rules, index, {
          field,
          operator,
          values: values.slice(0, NUMBER_OPERATORS[operator].count),
        });
  };
  let label = "Enter...";

  if (values.length > 0) {
    label = `${values.join(" – ")}${values.length < count ? " – …" : ""}`;
  }

  const blocked = toBlockedReason(rule, context);

  return {
    icon: option?.icon,
    key: JSON.stringify(rule),
    label: option?.name ?? field,
    menu: toMoveMenu(rule, context),
    options,
    segments: [
      {
        key: "operator",
        label: name,
        menu: {
          items,
          limit: context.toLimit(toRules),
          multiple: false,
          onValueChange: (next) => {
            onRules(toRules(next));
          },
          value: [current],
        },
      },
      {
        key: "values",
        label,
        panel: (close) =>
          // Typed values are of one rule; a replaced one starts from its own.
          createElement(NumberPanel, {
            blocked,
            key: JSON.stringify(rule),
            limits,
            onApply: (next: readonly string[]) => {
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
            operator: current,
            values: rule.values,
          }),
      },
    ],
  };
}

/** The menu rows of the operators an attribute offers. */
function toOperatorItems(
  operators: readonly QueryNumberOperator[],
): { icon: ReactElement; label: string; value: string }[] {
  const items: { icon: ReactElement; label: string; value: string }[] = [];

  for (const value of operators) {
    const { icon, name } = NUMBER_OPERATORS[value];

    items.push({ icon: createElement(icon), label: name, value });
  }

  return items;
}
