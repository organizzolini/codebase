import { RANGE_PREFIX, TEXT_PREFIX } from "../../filter-strip.constants";
import type {
  QueryAttribute,
  QueryFilterRule,
} from "../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";
import { useMoveMenu } from "../../components/move-menu/hooks/use-move-menu/use-move-menu";
import { useQueryCatalog } from "../../../../../../hooks/use-query-catalog/use-query-catalog";
import type { UseMoveMenuResult } from "../../components/move-menu/hooks/use-move-menu/use-move-menu.types";
import type { UseQueryCatalogResult } from "../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import { useCallback } from "react";
import type { UseFilterRulesResult } from "./use-filter-rules.types";

// 🧩 Hook

/**
 * DOC:use-filter-rules
 */
export function useFilterRules(): UseFilterRulesResult {
  // 🪝 Hooks
  const { listTextOperators, toNumberRule, toTextRule, toWithoutKind } =
    useMoveMenu();
  const { countFilterNodes, toFilterLimitReason } = useQueryCatalog();

  // 🏗 Setup

  // 💪 Handlers
  const toChangedRules = useCallback(
    (
      rules: readonly QueryFilterRule[],
      toggled: readonly string[],
      attributes: readonly QueryAttribute[],
    ): QueryFilterRule[] =>
      toChangedRulesUsing(
        listTextOperators,
        toNumberRule,
        toTextRule,
        toWithoutKind,
        rules,
        toggled,
        attributes,
      ),
    [listTextOperators, toNumberRule, toTextRule, toWithoutKind],
  );
  const toFilterLimit = useCallback(
    (maximum: number | undefined): FilterFacetContext["toLimit"] =>
      toFilterLimitUsing(countFilterNodes, toFilterLimitReason, maximum),
    [countFilterNodes, toFilterLimitReason],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toChangedRules, toFilterLimit, toToggledRules };
}

// 🔏 Private Functions

/** The rules after the opener ticks or clears each of some values. */
function toChangedRulesUsing(
  listTextOperators: UseMoveMenuResult["listTextOperators"],
  toNumberRule: UseMoveMenuResult["toNumberRule"],
  toTextRule: UseMoveMenuResult["toTextRule"],
  toWithoutKind: UseMoveMenuResult["toWithoutKind"],
  rules: readonly QueryFilterRule[],
  toggled: readonly string[],
  attributes: readonly QueryAttribute[],
): QueryFilterRule[] {
  let next = [...rules];

  // One function, so that a pick's call stack has room for its callees.
  for (const value of toggled) {
    const isText = value.startsWith(TEXT_PREFIX);

    if (isText || value.startsWith(RANGE_PREFIX)) {
      const field = value.slice(value.indexOf(":") + 1);
      const attribute = attributes.find((entry) => entry.slug === field);
      const others = toWithoutKind(next, attribute, { field, isText });

      if (others.length === next.length) {
        others.push(
          isText
            ? toTextRule(field, listTextOperators(attribute))
            : toNumberRule(field, attribute),
        );
      }

      next = others;
      continue;
    }

    const [field = "", slug = ""] = value.split("/");
    const index = next.findIndex(
      (rule) => rule.operator === "IS" && !rule.negated && rule.field === field,
    );

    next =
      index === -1
        ? [...next, { field, operator: "IS", values: [slug] }]
        : toToggledRules(next, index, [slug]);
  }

  return next;
}

/** What disables the picks whose rules would pass a cap. */
function toFilterLimitUsing(
  countFilterNodes: UseQueryCatalogResult["countFilterNodes"],
  toFilterLimitReason: UseQueryCatalogResult["toFilterLimitReason"],
  maximum: number | undefined,
): FilterFacetContext["toLimit"] {
  return (toNext) =>
    maximum === undefined
      ? undefined
      : {
          blocks: (added) => countFilterNodes(toNext(added)) > maximum,
          reason: toFilterLimitReason(maximum),
        };
}

/** The rules with a rule's options toggled, less a rule left with none. */
function toToggledRules(
  rules: readonly QueryFilterRule[],
  index: number,
  slugs: readonly string[],
): QueryFilterRule[] {
  const rule = rules[index];
  const next = [...rules];

  if (rule !== undefined) {
    const values = new Set(rule.values);

    for (const slug of slugs) {
      if (!values.delete(slug)) {
        values.add(slug);
      }
    }

    next.splice(
      index,
      1,
      ...(values.size === 0 ? [] : [{ ...rule, values: [...values] }]),
    );
  }

  return next;
}
