import { createElement, useCallback } from "react";

import { listOfferedValues } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-fields.utilities";
import { TAG_FIELD_PREFIX } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import {
  DERIVED_EDGES,
  TEMPORALITY_ROOT,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.constants";
import {
  COLOR_HINT,
  GROUP_MENU,
  TAG_PARENT,
} from "../../../components/querying/query-bar/components/group-strip/group-strip.constants";
import { TagIcon } from "../../../components/tags/tag-icon/tag-icon";
import { isMetricLayout } from "../../layout/use-layout-parameters/layout-names.utilities";
import { NONE_OPEN } from "../../layout/use-metric-layout/use-metric-layout.constants";
import { useEventGroupTags } from "../use-event-group-tags/use-event-group-tags";
import { useGroupStripItems } from "../use-group-strip-items/use-group-strip-items";

import type { TableGroupsValue } from "../../../components/layouts/table/components/table-groups-provider/table-groups-provider.types";
import type {
  DerivedEdge,
  EventGroupField,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TagItemsMenu } from "../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type {
  EventGroupLevelInput,
  FacetValueFieldsFragment,
} from "../../../graphql/generated/operations";
import type { LayoutName } from "../../layout/use-layout-parameters/layout-names.types";
import type { UseGroupStripResult } from "./use-group-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the Group strip reads and writes of a grouping, its menu's rows and its layout's rows.
 */
export function useGroupStrip(): UseGroupStripResult {
  // 🪝 Hooks
  const { listChildTags } = useEventGroupTags();
  const {
    describeTagItems,
    dropListedRows,
    nestTagItems,
    pickCandidates,
    toFieldItem,
    toTagItemRows,
  } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers
  const createGroupItems = useCallback(
    (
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
          if (
            menu.flag === "isGroupable" &&
            field.id.startsWith(TAG_FIELD_PREFIX)
          ) {
            item.value = field.id.slice(TAG_FIELD_PREFIX.length);
          }

          (field.edge === undefined ? roots : edges[field.edge]).push(item);
        }
      }

      return attachEdgeRows(roots, edges);
    },
    [
      describeTagItems,
      dropListedRows,
      nestTagItems,
      pickCandidates,
      toFieldItem,
      toTagItemRows,
    ],
  );
  const toGroupValue = useCallback(
    (
      grouping: readonly EventGroupLevelInput[],
      fields: readonly EventGroupField[],
      isDefaultGrouping = false,
    ): string[] => {
      const value: string[] = [];

      // Loops rather than callbacks keep the call stacks shallow.
      for (const level of isDefaultGrouping ? [] : grouping) {
        const field = fields.find((candidate) => candidate.id === level.field);

        if (Array.isArray(level.tags)) {
          value.push(...level.tags);
        } else if (field === undefined || field.levels.length === 0) {
          value.push(level.field);
        } else {
          value.push(...listChildTags(field, level.parent));
        }
      }

      return value;
    },
    [listChildTags],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createGroupItems,
    createTagParent,
    getCollapseHandlers,
    getGroupHint,
    hasGroupRows,
    labelGroupLevel,
    toGroupValue,
  };
}

// 🔏 Private Functions

/**
 * The Tag row, with Start and End rows of derived periods beneath Temporality's tags, or beside it without one.
 */
function attachEdgeRows(
  roots: readonly CascaderNode[],
  edges: Readonly<Record<DerivedEdge, CascaderNode[]>>,
): CascaderNode[] {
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
}

/**
 * The row above the tag roots: the tags as a whole, which picks the default.
 */
function createTagParent(roots: CascaderNode[]): CascaderNode {
  return {
    ...TAG_PARENT,
    children: roots,
    icon: createElement(TagIcon, { name: "tags" }),
  };
}

/** What a chip's menu offers for its run's levels: collapse all, expand all, in the table and timeline. */
function getCollapseHandlers(
  layout: LayoutName,
  groups: TableGroupsValue,
  levels: readonly number[],
): {
  onCollapseAll: (() => void) | undefined;
  onExpandAll: (() => void) | undefined;
} {
  const hasGroups = hasGroupRows(layout);
  // The Charts and Totals show only the top-level groups until a group is toggled, whatever lazy first path the state holds.
  const base =
    isMetricLayout(layout) && !groups.state.touched ? NONE_OPEN : undefined;

  return {
    onCollapseAll:
      hasGroups && groups.canCollapse(levels, base)
        ? () => {
            groups.collapseAll(levels, base);
          }
        : undefined,
    onExpandAll:
      hasGroups && groups.canExpand(levels, base)
        ? () => {
            groups.expandAll(levels, base);
          }
        : undefined,
  };
}

/**
 * What the strip says where the first group only colors: the month, week and day have no rows to section.
 */
function getGroupHint(layout: LayoutName): string | undefined {
  return hasGroupRows(layout) ? undefined : COLOR_HINT;
}

/**
 * Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
 */
function hasGroupRows(layout: LayoutName): boolean {
  return layout === "table" || layout === "timeline" || isMetricLayout(layout);
}

/** The name a level's chip shows: its field's label, then the tag whose children it groups by when that is not the root's own. */
function labelGroupLevel(
  level: EventGroupLevelInput,
  fields: readonly EventGroupField[],
): string {
  const field = fields.find((candidate) => candidate.id === level.field);
  const label = field?.label ?? level.field;
  const parent = field?.nodes.find((node) => node.id === level.parent);

  if (level.tags !== undefined && level.tags !== null && field !== undefined) {
    return nameTags(label, field.values, level.tags);
  }

  return parent === undefined ? label : `${label} › ${parent.name}`;
}

/**
 * The label, then the names of the tags found.
 */
function nameTags(
  label: string,
  values: readonly FacetValueFieldsFragment[],
  tags: readonly string[],
): string {
  const names = new Set<string>();

  // A loop rather than a callback keeps the call stacks shallow.
  for (const value of values) {
    if (tags.includes(value.id)) {
      names.add(value.name);
    }
  }

  return names.size === 0 ? label : `${label} › ${[...names].join(", ")}`;
}
