import { createElement, useMemo } from "react";

import { listOfferedValues } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-fields.utilities";
import {
  GROUP_MENU,
  TAG_PARENT,
} from "../../../components/calendar-query/calendar-group-strip/calendar-group-strip.constants";
import {
  DERIVED_EDGES,
  TEMPORALITY_ROOT,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.constants";
import { TagIcon } from "../../../components/calendar-query/tag-icon/tag-icon";

import type { TagItemsMenu } from "../../../components/calendar-query/calendar-group-strip/calendar-group-strip.types";
import type {
  DerivedEdge,
  EventGroupField,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  UseGroupItemsDependencies,
  UseGroupItemsResult,
} from "./use-group-items.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the nested choices of the group menu.
 */
export function useGroupItems(
  dependencies: Readonly<UseGroupItemsDependencies>,
): UseGroupItemsResult {
  // 🪝 Hooks
  const {
    describeTagItems,
    dropListedRows,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The Tag row, with the derived periods' rows beneath Temporality. */
    const attachEdgeRows = (
      roots: readonly CascaderNode[],
      edges: Readonly<Record<DerivedEdge, CascaderNode[]>>,
    ): CascaderNode[] => {
      const rows: CascaderNode[] = [];
      let temporality: CascaderNode | undefined;

      // Loops rather than callbacks keep the call stacks shallow.
      for (const root of roots) {
        if (root.label === TEMPORALITY_ROOT) {
          temporality = root;
        }
      }

      for (const edge of ["start", "end"] as const) {
        const { icon, label, value, verb } = DERIVED_EDGES[edge];

        rows.push({
          children: edges[edge],
          data: { folder: true },
          description: `Periods of when an event ${verb}.`,
          icon: createElement(TagIcon, { name: icon }),
          keywords: [label],
          label,
          value,
        });
      }

      if (temporality !== undefined) {
        temporality.children = [...(temporality.children ?? []), ...rows];
      }

      const beside = temporality === undefined ? rows : [];

      return roots.length === 0
        ? beside
        : [
            {
              ...TAG_PARENT,
              children: [...roots],
              icon: createElement(TagIcon, { name: "tags" }),
            },
            ...beside,
          ];
    };
    /** The nested choices: a Tag row per tag root, and derived periods. */
    const createGroupItems = (
      fields: readonly EventGroupField[],
      menu: Readonly<TagItemsMenu> = GROUP_MENU,
    ): CascaderNode[] => {
      const roots: CascaderNode[] = [];
      const edges: Record<DerivedEdge, CascaderNode[]> = { end: [], start: [] };

      // Loops rather than callbacks keep the call stacks shallow; every callee is a leaf.
      for (const field of fields) {
        const offered = listOfferedValues(
          pickCandidates(field.values, menu.leaves),
          menu.flag,
        );
        const children = nestTagItems(
          dropListedRows(
            toTagItemRows(offered, describeTagItems(offered), menu.leaves),
            menu.leaves,
          ),
        );
        const item = toFieldItem(field, children, menu.flag);

        if (item !== undefined) {
          (field.edge === undefined ? roots : edges[field.edge]).push(item);
        }
      }

      return attachEdgeRows(roots, edges);
    };

    return { attachEdgeRows, createGroupItems };
  }, [
    describeTagItems,
    dropListedRows,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
