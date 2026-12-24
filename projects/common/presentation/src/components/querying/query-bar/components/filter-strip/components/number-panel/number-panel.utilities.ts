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

/** A comparison's facet: its attribute, operator and value buttons. */
export function toNumberFacet(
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

    if (operator === undefined) return [...rules];

    const needed = NUMBER_OPERATORS[operator].count;

    // Too few values leave it unfinished, never a one-ended range.
    return toReplacedRules(rules, index, {
      field,
      operator,
      values: values.length < needed ? [] : values.slice(0, needed),
    });
  };
  let label = "Enter...";

  if (values.length > 0) {
    label = `${values.join(" – ")}${values.length < count ? " – …" : ""}`;
  }

  // Any values count the same, so zeros stand for those not yet typed.
  const toBlocked = (): string | undefined => {
    const filled = toReplacedRules(rules, index, {
      ...rule,
      values: count === 2 ? ["0", "0"] : ["0"],
    });
    const cap =
      countFilterNodes(filled) > countFilterNodes(rules)
        ? context.toLimit(() => filled)
        : undefined;

    return cap?.blocks([field]) === true ? cap.reason : undefined;
  };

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
            toBlocked,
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
