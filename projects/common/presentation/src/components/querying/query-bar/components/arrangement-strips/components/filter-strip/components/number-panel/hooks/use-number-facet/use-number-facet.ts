import { createElement, type ReactElement, useCallback } from "react";
import { NUMBER_OPERATORS } from "../../../../../../../../query-bar.constants";
import { isNumberOperator } from "../../../../../../../../query-bar.utilities";
import { NumberPanel } from "../../number-panel";
import type { QueryFacetModel } from "../../../../../../../../../query-strip/query-strip.types";
import type {
  QueryFilterRule,
  QueryNumberOperator,
} from "../../../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../../../filter-strip.types";
import { useQueryCatalog } from "../../../../../../../../hooks/use-query-catalog/use-query-catalog";
import { useMoveMenu } from "../../../move-menu/hooks/use-move-menu/use-move-menu";
import type { UseQueryCatalogResult } from "../../../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import type { UseMoveMenuResult } from "../../../move-menu/hooks/use-move-menu/use-move-menu.types";
import type { UseNumberFacetResult } from "./use-number-facet.types";

// 🧩 Hook

/**
 * DOC:use-number-facet
 */
export function useNumberFacet(): UseNumberFacetResult {
  // 🪝 Hooks
  const { countFilterNodes, findNumberLimits, findOption } = useQueryCatalog();
  const { toMoveMenu, toReplacedRules } = useMoveMenu();

  // 🏗 Setup

  // 💪 Handlers
  const toNumberFacet = useCallback(
    (rule: QueryFilterRule, context: FilterFacetContext): QueryFacetModel =>
      toNumberFacetUsing(
        countFilterNodes,
        findNumberLimits,
        findOption,
        toMoveMenu,
        toReplacedRules,
        rule,
        context,
      ),
    [
      countFilterNodes,
      findNumberLimits,
      findOption,
      toMoveMenu,
      toReplacedRules,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toNumberFacet };
}

// 🔏 Private Functions

/** A comparison's facet: its attribute, operator and value buttons. */
function toNumberFacetUsing(
  countFilterNodes: UseQueryCatalogResult["countFilterNodes"],
  findNumberLimits: UseQueryCatalogResult["findNumberLimits"],
  findOption: UseQueryCatalogResult["findOption"],
  toMoveMenu: UseMoveMenuResult["toMoveMenu"],
  toReplacedRules: UseMoveMenuResult["toReplacedRules"],
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onRules, options, rules } = context;
  const { field } = rule;
  const option = findOption(catalog.attributes, field);
  const limits = findNumberLimits(catalog.attributes, field);
  // Always one here: the guard is what tells the type so.
  const current = isNumberOperator(rule.operator) ? rule.operator : "BETWEEN";
  const { count, name } = NUMBER_OPERATORS[current];
  const values = rule.values.filter((value) => value !== "");
  const items = toOperatorItems(limits?.operators ?? []);

  const toRules = ([next]: readonly string[]): QueryFilterRule[] => {
    const operator = limits?.operators?.find((other) => other === next);

    if (operator === undefined) return [...rules];

    const needed = NUMBER_OPERATORS[operator].count;

    let written = values.length < needed ? [] : values.slice(0, needed);

    // A required filter never goes unfinished: its one value fills both ends.
    if (written.length === 0 && context.isKept) {
      written = [...values, ...values].slice(0, needed);
    }

    // Too few values leave it unfinished, never a one-ended range.
    return toReplacedRules(rules, index, {
      field,
      operator,
      values: written,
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
