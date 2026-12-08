import { createElement } from "react";

import { TAG_PARENT_VALUE } from "../../../../../components/controls/query-cascader/components/filter-cascader/filter-cascader.constants";
import { FILTER_OPERATORS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.constants";
import { DERIVED_FIELD_IDS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { OPERATOR_ICONS } from "../../../../../components/querying/query-bar/components/filter-strip/filter-strip.constants";
import { useFilterFieldChip } from "../../../../controls/use-filter-field-chip/use-filter-field-chip";
import { useQueryStripFacet } from "../../../../query-strip/use-query-strip-facet/use-query-strip-facet";
import { useFilterRules } from "../use-filter-rules/use-filter-rules";

import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type {
  EventFilterField,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { StripFold } from "../../../../../components/querying/query-bar/components/query-strip-base/query-strip-base.types";
import type { UseQueryStripFacetResult } from "../../../../query-strip/use-query-strip-facet/use-query-strip-facet.types";
import type { UseFilterFacetsResult } from "./use-filter-facets.types";
import type { CascaderNode, FilterOperator } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives one facet for each filter rule: its field, operation and value buttons with the menus they open, and what its ellipsis does.
 */
export function useFilterFacets(): UseFilterFacetsResult {
  // 🪝 Hooks
  const { createFieldItems, moveRuleField } = useFilterFieldChip();
  const { createFacetMenu, createMenuModel } = useQueryStripFacet();
  const {
    isRequiredRule,
    listOperators,
    listRules,
    removeRule,
    setOperator,
    setValue,
  } = useFilterRules();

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
  const createFilterFacets: UseFilterFacetsResult["createFilterFacets"] = (
    query,
    context,
  ) => {
    const { createValueSegment, fields, fold, offered, onChange } = context;
    const choices = offered.filter(
      (candidate) => candidate.id !== DERIVED_FIELD_IDS.date,
    );
    const picks = { choices, items: createFieldItems(choices), onChange };
    const facets: QueryFacetModel[] = [];

    // A loop rather than a mapping callback keeps the call stacks shallow.
    for (const rule of listRules(query)) {
      const field = fields.find((candidate) => candidate.id === rule.path[0]);
      const isRequired = isRequiredRule(rule);
      const remove = (): void => {
        onChange(removeRule(query, rule.id));
      };

      if (field === undefined) {
        facets.push({
          ellipsis: { onRemove: remove },
          key: rule.id,
          label: rule.path[0] ?? "",
        });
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
        ellipsis: toEllipsis(isRequired, fold, remove),
        icon: field.icon,
        key: rule.id,
        label: field.label,
        ...(isRequired
          ? { pinned: true }
          : { menu: createFieldMenu(rule, query, picks) }),
        segments: value === undefined ? [operation] : [operation, value],
      });
    }

    return facets;
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return { createFilterFacets, listFacetNames };
}

// 🔏 Private Functions

/**
 * The operators of a field the API takes, as the rows of a flat menu with a symbol each.
 */
function createOperatorItems(
  operators: readonly FilterOperator[],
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
 * What a facet's ellipsis can do: a required rule can neither fold nor go.
 */
function toEllipsis(
  isRequired: boolean,
  fold: StripFold | undefined,
  remove: () => void,
): QueryFacetModel["ellipsis"] {
  return isRequired
    ? { onFold: undefined, onRemove: undefined }
    : { onFold: fold?.onFold, onRemove: remove };
}

/**
 * The button for a rule's operation, opening the field's operators with the rule's own picked.
 */
function toOperationSegment(
  rule: Readonly<EventFilterRule>,
  operators: readonly FilterOperator[],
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
