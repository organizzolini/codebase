import { createElement, useCallback, useMemo } from "react";

import { TagIcon } from "../../../../../../../calendar-page/components/index-calendar/components/tag-icon/tag-icon";
import { TagLead } from "../../../../../../../calendar-page/components/index-calendar/components/tag-lead/tag-lead";
import { useTable } from "../../../../../../../layouts/components/layout-sections/components/layout-database-table/hooks/use-table/use-table";
import { DEFAULT_COLUMN_IDS } from "../../../../../../../layouts/components/layout-sections/components/layout-database-table/layout-database-table.constants";
import { useQueryStripFacet } from "../../../../../../hooks/use-query-strip-facet/use-query-strip-facet";
import { ALL_TAGS_FIELD } from "../../../../../group-strip/hooks/use-group-query/event-groups.constants";
import {
  COLUMN_OPTIONS,
  COLUMNS_PLACEHOLDER,
} from "../../../../select-strip.constants";

import { useSelectParts } from "./hooks/use-select-parts/use-select-parts";

import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../query-strip/query-strip.types";
import type {
  UseSelectColumnsProperties,
  UseSelectColumnsResult,
} from "./use-select-columns.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the table's Select strip: the columns shown as facets, over the link's columns, with the picks, moves and removals written back.
 */
export function useSelectColumns(
  properties: Readonly<UseSelectColumnsProperties>,
): UseSelectColumnsResult {
  const { fields, fold, onChange, tags, value: columns } = properties;

  // 🪝 Hooks
  const table = useTable();
  const { isOfferedRow, moveListItem, resolveColumns } = useSelectParts({
    table,
  });
  const { createFacetMenu, createMenuModel } = useQueryStripFacet();
  const items = useMemo(() => createColumnItems(tags), [tags]);
  const isColumnChoice = useCallback(
    (node: Readonly<CascaderNode>): boolean =>
      node.value !== ALL_TAGS_FIELD && isOfferedRow(node),
    [isOfferedRow],
  );

  // 🏗 Setup
  const ids = columns.length === 0 ? DEFAULT_COLUMN_IDS : columns;
  const shown = useMemo(() => resolveColumns(ids, fields), [fields, ids]);
  const order = shown.map((entry) => entry.id);
  const facets: QueryFacetModel[] = [];

  // 💪 Handlers
  const pick = (next: readonly string[]): void => {
    onChange(toColumnIds(next, ids));
  };

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const [index, column] of shown.entries()) {
    facets.push({
      ellipsis: {
        onFold: fold,
        onMoveLeft:
          index === 0
            ? undefined
            : () => {
                onChange(moveListItem(order, index, -1));
              },
        onMoveRight:
          index === shown.length - 1
            ? undefined
            : () => {
                onChange(moveListItem(order, index, 1));
              },
        onOnly:
          shown.length === 1
            ? undefined
            : () => {
                onChange(toColumnIds([column.id], ids));
              },
        onRemove: () => {
          onChange(
            toColumnIds(
              order.filter((_entry, at) => at !== index),
              ids,
            ),
          );
        },
      },
      icon: createElement(TagLead, {
        icon: column.icon,
        id: column.id,
        label: column.label,
      }),
      key: column.id,
      label: column.name ?? column.label,
      menu: createMenuModel(
        createFacetMenu(items, {
          defaultExpanded: [ALL_TAGS_FIELD],
          onPick: (picked) => {
            onChange([
              ...new Set(ids.map((id) => (id === column.id ? picked : id))),
            ]);
          },
          relationSelection: { onValueChange: pick, value: ids },
          selectable: isColumnChoice,
          value: [column.id],
          verb: "Select",
        }),
        COLUMNS_PLACEHOLDER,
      ),
      title: column.label,
    });
  }

  const menu: QueryMenuModel = {
    branchBoxes: true,
    branchTags: true,
    cascade: false,
    defaultExpanded: [ALL_TAGS_FIELD],
    items,
    multiple: true,
    onValueChange: pick,
    parentBoxes: true,
    placeholder: COLUMNS_PLACEHOLDER,
    selectable: isColumnChoice,
    value: [...ids],
    verb: "Select",
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    facets,
    menu,
    names: shown.map((column) => column.name ?? column.label),
  };
}

// 🔏 Private Functions

/**
 * The nested choices: an event's name and times, then each tag root with its tags that have tags beneath them.
 */
function createColumnItems(tags: readonly CascaderNode[]): CascaderNode[] {
  const base: CascaderNode[] = COLUMN_OPTIONS.map((option) => ({
    description: option.description,
    icon: createElement(TagIcon, { name: option.icon }),
    keywords: [option.label],
    label: option.label,
    value: option.id,
  }));

  return [...base, ...tags];
}

/**
 * The columns after a list click: columns still ticked keep their place, newly ticked ones follow; none means the defaults.
 */
function toColumnIds(
  next: readonly string[],
  previous: readonly string[],
): string[] {
  const kept = previous.filter((id) => next.includes(id));
  const added = next.filter((id) => !previous.includes(id));

  return [...kept, ...added];
}
