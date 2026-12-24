import { createElement, type ReactElement } from "react";

import { NUMBER_OPERATORS } from "../../../../query-bar.constants";
import {
  countFilterNodes,
  findOption,
  isNumberOperator,
} from "../../../../query-bar.utilities";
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

/** A comparison's facet: its attribute, operator and value buttons. */
export function toNumberFacet(
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onRules, options, rules } = context;
  const { field } = rule;
  const option = findOption(catalog.attributes, field);
  const limits = toComparing(catalog.attributes, field);
  const current = rule.operator as QueryNumberOperator;
  const { count, name } = NUMBER_OPERATORS[current];
  const values = rule.values.filter((value) => value !== "");
  const items: { icon: ReactElement; label: string; value: string }[] = [];

  for (const value of limits?.operators ?? []) {
    const { icon, name: label } = NUMBER_OPERATORS[value];

    items.push({ icon: createElement(icon), label, value });
  }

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

  // Any values count the same, so two stand for those not yet typed.
  const filled = toReplacedRules(rules, index, { ...rule, values: ["0", "0"] });
  const cap =
    countFilterNodes(filled) > countFilterNodes(rules)
      ? context.toLimit(() => filled)
      : undefined;
  const blocked = cap?.blocks([field]) === true ? cap.reason : undefined;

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

// 🔏 Private Functions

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
