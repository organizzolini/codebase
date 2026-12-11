import { createElement } from "react";

import { FILTER_OPERATORS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.constants";
import { DERIVED_FIELD_IDS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { OPERATOR_ICONS } from "../../../../../components/querying/query-bar/components/filter-strip/filter-strip.constants";
import { useFilterFieldFacet } from "../../../../controls/use-filter-field-facet/use-filter-field-facet";
import { useQueryStripFacet } from "../../../../query-strip/use-query-strip-facet/use-query-strip-facet";
import { TAG_PARENT_VALUE } from "../../../../query/use-query-menu-tree/hooks/use-filter-cascader/use-filter-cascader.constants";
import { useFilterDateRange } from "../use-filter-date-range/use-filter-date-range";
import { useFilterRules } from "../use-filter-rules/use-filter-rules";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterOperator,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { QueryFacetEllipsisCapabilities } from "../../../../query-strip/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { UseQueryStripFacetResult } from "../../../../query-strip/use-query-strip-facet/use-query-strip-facet.types";
import type { UseFilterRulesResult } from "../use-filter-rules/use-filter-rules.types";
import type {
  FilterFacetsContext,
  UseFilterFacetsResult,
} from "./use-filter-facets.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives one facet for each filter rule: its field, operation and value buttons with the menus they open, and what its ellipsis does.
 */
export function useFilterFacets(): UseFilterFacetsResult {
  // 🪝 Hooks
  const { createFieldItems, moveRuleField } = useFilterFieldFacet();
  const { createFacetMenu, createMenuModel } = useQueryStripFacet();
  const filterRules = useFilterRules();
  const {
    isRequiredRule,
    listOperators,
    listRules,
    removeRule,
    setOperator,
    setValue,
  } = filterRules;
  const { createDateFacet, createWeekdayMenu } = useFilterDateRange();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The menu of a rule's field button; a pick moves the rule.
   */
  const createFieldMenu = (
    rule: Readonly<EventFilterRule>,
    query: EventFilterQuery,
    picks: Readonly<{
      choices: readonly EventFilterField[];
      items: CascaderNode[];
      onChange: (query: EventFilterQuery) => void;
    }>,
  ): QueryMenuModel => {
    const ids = new Set(picks.choices.map((candidate) => candidate.id));

    return createMenuModel(
      createFacetMenu(picks.items, {
        defaultExpanded: [TAG_PARENT_VALUE],
        onPick: (picked) => {
          const next = picks.choices.find(
            (candidate) => candidate.id === picked,
          );

          if (next !== undefined) {
            picks.onChange(moveRuleField(query, rule.id, next));
          }
        },
        selectable: (node) => ids.has(node.value),
        value: [rule.path[0] ?? ""],
      }),
      "Filter by...",
    );
  };
  const createRuleFacets = (
    query: EventFilterQuery,
    context: Readonly<FilterFacetsContext>,
  ): QueryFacetModel[] => {
    const { createValueSegment, fields, onChange } = context;
    const choices = fields.filter((candidate) => !isOwnedField(candidate.id));
    const picks = { choices, items: createFieldItems(choices), onChange };
    const facets: QueryFacetModel[] = [];

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const rule of listRules(query)) {
      // The date range facet draws the date rule, which stays in the filter.
      if (isRequiredRule(rule)) {
        continue;
      }

      const field = fields.find((candidate) => candidate.id === rule.path[0]);
      const remove = (): void => {
        onChange(removeRule(query, rule.id));
      };

      if (field === undefined) {
        facets.push(toUnknownFacet(rule, remove));
        continue;
      }

      const operation = toOperationSegment(rule, listOperators(field), {
        createFacetMenu,
        createMenuModel,
        onPick: (operator) => {
          onChange(setOperator(query, rule.id, { field, operator }));
        },
      });
      const value = createValueSegment(rule, field, (next) => {
        onChange(setValue(query, rule.id, next));
      });

      facets.push({
        closeOnPick: true,
        ellipsis: createEllipsis(filterRules, context, { id: rule.id, query }),
        icon: field.icon,
        key: rule.id,
        label: field.label,
        // Weekday is picked in the date range facet's menu, so it never moves.
        ...(isOwnedField(field.id)
          ? {}
          : { menu: createFieldMenu(rule, query, picks) }),
        segments: value === undefined ? [operation] : [operation, value],
      });
    }

    return facets;
  };
  const createFilterFacets: UseFilterFacetsResult["createFilterFacets"] = (
    query,
    context,
  ) => {
    const { createValueMenu, date, fields, onChange } = context;
    const rules = createRuleFacets(query, context);

    return date === undefined
      ? rules
      : [
          createDateFacet(
            date,
            createWeekdayMenu({ createValueMenu, fields, onChange, query }),
          ),
          ...rules,
        ];
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { createFilterFacets, listFacetNames };
}

// 🔏 Private Functions

/**
 * What a rule's ellipsis does: fold, remove, and swap it with its neighbor, which nothing at an end does.
 */
function createEllipsis(
  rules: Pick<UseFilterRulesResult, "canMoveRule" | "moveRule" | "removeRule">,
  context: Readonly<FilterFacetsContext>,
  rule: Readonly<{ id: string; query: EventFilterQuery }>,
): QueryFacetEllipsisCapabilities {
  const { fold, onChange } = context;
  const { id, query } = rule;
  const toMove = (step: -1 | 1): (() => void) | undefined =>
    rules.canMoveRule(query, id, step)
      ? () => {
          onChange(rules.moveRule(query, id, step));
        }
      : undefined;

  return {
    onFold: fold?.onFold,
    onMoveLeft: toMove(-1),
    onMoveRight: toMove(1),
    onRemove: () => {
      onChange(rules.removeRule(query, id));
    },
  };
}

/**
 * The operators of a field the API takes, as the rows of a flat menu with a symbol each.
 */
function createOperatorItems(
  operators: readonly EventFilterOperator[],
): CascaderNode[] {
  const items: CascaderNode[] = [];

  for (const operator of operators) {
    const Icon = OPERATOR_ICONS[operator.value];

    if (Object.hasOwn(FILTER_OPERATORS, operator.value)) {
      items.push({
        ...(Icon === undefined
          ? {}
          : { icon: createElement(Icon, { "aria-hidden": true }) }),
        keywords: [operator.label],
        label: operator.label,
        value: operator.value,
      });
    }
  }

  return items;
}

/**
 * Whether the date range facet owns a field: the date itself and the Weekday in its menu.
 */
function isOwnedField(id: string): boolean {
  return id === DERIVED_FIELD_IDS.date || id === DERIVED_FIELD_IDS.weekday;
}

/**
 * The names a folded strip lists: those of the facets that can be folded.
 */
function listFacetNames(facets: readonly QueryFacetModel[]): string[] {
  const names: string[] = [];

  for (const item of facets) {
    if (item.pinned !== true) {
      names.push(item.label);
    }
  }

  return names;
}

/**
 * The button for a rule's operation, opening the field's operators with the rule's own picked.
 */
function toOperationSegment(
  rule: Readonly<EventFilterRule>,
  operators: readonly EventFilterOperator[],
  tools: Readonly<
    Pick<UseQueryStripFacetResult, "createFacetMenu" | "createMenuModel"> & {
      onPick: (operator: string) => void;
    }
  >,
): QueryFacetSegmentModel {
  const items = createOperatorItems(operators);

  return {
    closeOnPick: true,
    key: "operation",
    label:
      operators.find((candidate) => candidate.value === rule.operator)?.label ??
      rule.operator,
    menu: tools.createMenuModel(
      tools.createFacetMenu(items, {
        onPick: tools.onPick,
        value: [rule.operator],
      }),
      "Search operations...",
    ),
  };
}

/**
 * The plain button of a rule whose field the data lacks, which can only be removed.
 */
function toUnknownFacet(
  rule: Readonly<EventFilterRule>,
  remove: () => void,
): QueryFacetModel {
  return {
    ellipsis: { onRemove: remove },
    key: rule.id,
    label: rule.path[0] ?? "",
  };
}
