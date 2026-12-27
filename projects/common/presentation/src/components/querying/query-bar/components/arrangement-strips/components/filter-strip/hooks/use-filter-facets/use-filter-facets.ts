import { OPERATOR_NAMES } from "../../filter-strip.constants";
import type { QueryFacetModel } from "../../../../../../../query-strip/query-strip.types";
import type { QueryFilterRule } from "../../../../../../query-bar.types";
import type { FilterFacetContext } from "../../filter-strip.types";
import type { ReactNode } from "react";
import { useQueryCatalog } from "../../../../../../hooks/use-query-catalog/use-query-catalog";
import { useMoveMenu } from "../../components/move-menu/hooks/use-move-menu/use-move-menu";
import { useMenuNodes } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useFilterRules } from "../use-filter-rules/use-filter-rules";
import type { UseQueryCatalogResult } from "../../../../../../hooks/use-query-catalog/use-query-catalog.types";
import type { UseMoveMenuResult } from "../../components/move-menu/hooks/use-move-menu/use-move-menu.types";
import type { UseMenuNodesResult } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes.types";
import type { UseFilterRulesResult } from "../use-filter-rules/use-filter-rules.types";
import { useCallback } from "react";
import type { UseFilterFacetsResult } from "./use-filter-facets.types";

// 🧩 Hook

/**
 * DOC:use-filter-facets
 */
export function useFilterFacets(): UseFilterFacetsResult {
  // 🪝 Hooks
  const {
    countFilterNodes,
    findDiscrete,
    findNumberLimits,
    findOption,
    toChanges,
  } = useQueryCatalog();
  const {
    toDiscreteRule,
    toMoveMenu,
    toRangeBounds,
    toRangeRule,
    toReplacedRules,
  } = useMoveMenu();
  const { toLoadStatus, toNodes } = useMenuNodes();
  const { toToggledRules } = useFilterRules();

  // 🏗 Setup

  // 💪 Handlers
  const toDiscreteFacet = useCallback(
    (rule: QueryFilterRule, context: FilterFacetContext): QueryFacetModel =>
      toDiscreteFacetUsing(
        findDiscrete,
        findOption,
        toChanges,
        toDiscreteRule,
        toLoadStatus,
        toMoveMenu,
        toNodes,
        toReplacedRules,
        toToggledRules,
        rule,
        context,
      ),
    [
      findDiscrete,
      findOption,
      toChanges,
      toDiscreteRule,
      toLoadStatus,
      toMoveMenu,
      toNodes,
      toReplacedRules,
      toToggledRules,
    ],
  );
  const toRangeFacet = useCallback(
    (rule: QueryFilterRule, context: FilterFacetContext): QueryFacetModel =>
      toRangeFacetUsing(
        countFilterNodes,
        findNumberLimits,
        findOption,
        toMoveMenu,
        toRangeBounds,
        toRangeRule,
        toReplacedRules,
        rule,
        context,
      ),
    [
      countFilterNodes,
      findNumberLimits,
      findOption,
      toMoveMenu,
      toRangeBounds,
      toRangeRule,
      toReplacedRules,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { toDiscreteFacet, toRangeFacet };
}

// 🔏 Private Functions

/** A discrete rule's facet: its attribute, operator and values buttons. */
function toDiscreteFacetUsing(
  findDiscrete: UseQueryCatalogResult["findDiscrete"],
  findOption: UseQueryCatalogResult["findOption"],
  toChanges: UseQueryCatalogResult["toChanges"],
  toDiscreteRule: UseMoveMenuResult["toDiscreteRule"],
  toLoadStatus: UseMenuNodesResult["toLoadStatus"],
  toMoveMenu: UseMoveMenuResult["toMoveMenu"],
  toNodes: UseMenuNodesResult["toNodes"],
  toReplacedRules: UseMoveMenuResult["toReplacedRules"],
  toToggledRules: UseFilterRulesResult["toToggledRules"],
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onLoadOptions, onRules, options, rules } = context;
  const attribute = findDiscrete(catalog.attributes, rule.field);
  const offered = attribute?.discrete?.options ?? [];
  const names: string[] = [];
  const values: string[] = [];

  const icons: ReactNode[] = [];

  for (const slug of rule.values) {
    const option = findOption(offered, slug);

    icons.push(option?.icon);
    names.push(option?.name ?? slug);
    values.push(`${rule.field}/${slug}`);
  }

  const [first = "Any value"] = names;
  const operator = rule.negated === true ? "none" : "any";

  return {
    icon: attribute?.icon,
    key: JSON.stringify(rule),
    label: attribute?.name ?? rule.field,
    menu: toMoveMenu(rule, context),
    options: {
      ...options,
      onAnother: () => {
        const next: QueryFilterRule[] = [...rules];

        next.splice(index + 1, 0, toDiscreteRule(rule.field, []));
        onRules(next);
      },
    },
    segments: [
      {
        key: "operator",
        label: OPERATOR_NAMES[operator],
        menu: {
          items: [
            { label: OPERATOR_NAMES.any, value: "any" },
            { label: OPERATOR_NAMES.none, value: "none" },
          ],
          limit: context.toLimit(([next]) => [
            ...rules.slice(0, index),
            { ...rule, negated: next === "none" },
            ...rules.slice(index + 1),
          ]),
          multiple: false,
          onValueChange: ([next]) => {
            onRules(
              toReplacedRules(
                rules,
                index,
                toDiscreteRule(rule.field, rule.values, next === "none"),
              ),
            );
          },
          value: [operator],
        },
      },
      {
        icon: icons.length === 1 ? icons[0] : undefined,
        key: "values",
        label: names.length > 1 ? `${first} +${names.length - 1}` : first,
        menu: {
          items: toNodes(offered, `${rule.field}/`),
          limit: context.toLimit((added) => {
            const next = [...rule.values];

            for (const value of added) {
              next.push(value.slice(rule.field.length + 1));
            }

            return [
              ...rules.slice(0, index),
              { ...rule, values: next },
              ...rules.slice(index + 1),
            ];
          }),
          multiple: true,
          onValueChange: (next) => {
            const { added, removed } = toChanges(values, next);
            const toggled = toSlugs(rule.field, [...added, ...removed]);

            if (toggled.length > 0) {
              onRules(toToggledRules(rules, index, toggled));
            }
          },
          status: toLoadStatus(attribute, context.failedAttributes),
          value: values,
          verb: "Filter",
        },
        onOpen: () => {
          onLoadOptions?.(rule.field);
        },
        title: names.length > 1 ? names.join(", ") : undefined,
      },
    ],
  };
}

/** A range rule's facet: its attribute and bounds buttons. */
function toRangeFacetUsing(
  countFilterNodes: UseQueryCatalogResult["countFilterNodes"],
  findNumberLimits: UseQueryCatalogResult["findNumberLimits"],
  findOption: UseQueryCatalogResult["findOption"],
  toMoveMenu: UseMoveMenuResult["toMoveMenu"],
  toRangeBounds: UseMoveMenuResult["toRangeBounds"],
  toRangeRule: UseMoveMenuResult["toRangeRule"],
  toReplacedRules: UseMoveMenuResult["toReplacedRules"],
  rule: QueryFilterRule,
  context: FilterFacetContext,
): QueryFacetModel {
  const { catalog, index, onRules, options, renderPanel, rules } = context;
  const { field } = rule;
  const option = findOption(catalog.attributes, field);
  const limits = findNumberLimits(catalog.attributes, field);
  const [start = "", end = ""] = rule.values;
  let label = end === "" ? "any value" : `up to ${end}`;

  if (start !== "") {
    label = end === "" ? `from ${start}` : `from ${start} to ${end}`;
  }

  const wasBounded = start !== "" || end !== "";
  const bounds = toRangeBounds(rule);

  if (bounds.outside === true && wasBounded) {
    label =
      start !== "" && end !== ""
        ? `outside ${start} to ${end}`
        : `outside ${label}`;
  }

  // Any bounds take the same room, so one stands for those not yet typed.
  const toBlocked = (isOutside: boolean): string | undefined => {
    const next = toReplacedRules(
      rules,
      index,
      toRangeRule(field, { outside: isOutside, start: 0 }),
    );
    const limit =
      countFilterNodes(next) > countFilterNodes(rules)
        ? context.toLimit(() => next)
        : undefined;

    return limit?.blocks([field]) === true ? limit.reason : undefined;
  };

  return {
    icon: option?.icon,
    key: JSON.stringify(rule),
    label: option?.name ?? field,
    menu: toMoveMenu(rule, context),
    options,
    segments: [
      {
        key: "bounds",
        label,
        panel: (close) =>
          renderPanel({ bounds, limits }, toBlocked, (next) => {
            close();

            const isBounded =
              next.start !== undefined || next.end !== undefined;
            const replaced = [...rules];

            // Clearing the last bound removes the rule; an unbounded one stays.
            if (isBounded || wasBounded) {
              replaced.splice(
                index,
                1,
                ...(isBounded ? [toRangeRule(field, next)] : []),
              );
              onRules(replaced);
            }
          }),
      },
    ],
  };
}

/** The filter slugs of an attribute's menu values. */
function toSlugs(field: string, values: readonly string[]): string[] {
  return values.map((value) => value.slice(field.length + 1));
}
