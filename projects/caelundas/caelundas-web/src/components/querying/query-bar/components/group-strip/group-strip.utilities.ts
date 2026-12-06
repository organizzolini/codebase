import { createElement } from "react";

import { isMetricLayout } from "../../../../../hooks/use-layout-params/layout-names.utilities";
import { NONE_OPEN } from "../../../../../hooks/use-metric-layout/use-metric-layout.constants";
import { TagIcon } from "../../../../tags/tag-icon/tag-icon";
import { listOfferedValues } from "../filter-strip/components/event-filter-model/event-filter-fields.utilities";
import { TAG_FIELD_PREFIX } from "../filter-strip/components/event-filter-model/event-filters.constants";

import {
  getRootGrouping,
  resolveEventGrouping,
} from "./components/event-group-model/event-group-fields.utilities";
import {
  DERIVED_EDGES,
  TEMPORALITY_ROOT,
} from "./components/event-group-model/event-groups.constants";
import { listChildTags } from "./components/event-group-tags/event-group-tags.utilities";
import {
  describeTagItems,
  dropListedRows,
  nestTagItems,
  pickCandidates,
  toFieldItem,
  toTagItemRows,
} from "./components/group-strip-items/group-strip-items.utilities";
import { COLOR_HINT, GROUP_MENU, TAG_PARENT } from "./group-strip.constants";

import type { FacetValueFieldsFragment } from "../../../../../graphql/generated/operations";
import type { LayoutName } from "../../../../../hooks/use-layout-params/layout-names.types";
import type { TableGroupsValue } from "../../../../layouts/table/components/table-groups-provider/table-groups-provider.types";
import type {
  DerivedEdge,
  EventGroupField,
  EventGroupLevel,
} from "./components/event-group-model/event-groups.types";
import type { TagItemsMenu } from "./group-strip.types";
import type { CascaderNode } from "@codebase/presentation";

// 🔏 Private Functions

/**
 * The Tag row, with Start and End rows of derived periods beneath Temporality's tags, or beside it without one.
 */
export function attachEdgeRows(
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
 * The nested choices: a Tag row of each tag root with its offered tags, and the Start and End rows of derived periods.
 */
export function createGroupItems(
  fields: readonly EventGroupField[],
  menu: Readonly<TagItemsMenu> = GROUP_MENU,
): CascaderNode[] {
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
}

/**
 * The row above the tag roots: the tags as a whole, which picks the default.
 */
export function createTagParent(roots: CascaderNode[]): CascaderNode {
  return {
    ...TAG_PARENT,
    children: roots,
    icon: createElement(TagIcon, { name: "tags" }),
  };
}

/** What a chip's menu offers for its run's levels: collapse all, expand all, in the table and timeline. */
export function getCollapseHandlers(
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
export function getGroupHint(layout: LayoutName): string | undefined {
  return hasGroupRows(layout) ? undefined : COLOR_HINT;
}

// 🌎 Public Functions

/**
 * Whether a layout has groups of rows to open and close: the table, the timeline and the metric layouts.
 */
export function hasGroupRows(layout: LayoutName): boolean {
  return layout === "table" || layout === "timeline" || isMetricLayout(layout);
}

/** The name a level's chip shows: its field's label, then the tag whose children it groups by when that is not the root's own. */
export function labelGroupLevel(
  level: EventGroupLevel,
  fields: readonly EventGroupField[],
): string {
  const field = fields.find((candidate) => candidate.id === level.field);
  const label = field?.label ?? level.field;
  const parent = field?.nodes.find((node) => node.id === level.parent);

  if (level.tags !== undefined && field !== undefined) {
    return nameTags(label, field.values, level.tags);
  }

  return parent === undefined ? label : `${label} › ${parent.name}`;
}

/**
 * What tells one level from another: its field and parent, and whether it picks tags.
 */
export function levelKey(level: EventGroupLevel): string {
  return `${level.field}|${level.parent ?? ""}${level.tags === undefined ? "" : "|*"}`;
}

/** The grouping the ticked values mean: kept levels keep their place, new ones follow, senseless ones drop, up to the maximum. */
export function toGrouping(
  value: readonly string[],
  grouping: readonly EventGroupLevel[],
  fields: readonly EventGroupField[],
): EventGroupLevel[] {
  return resolveEventGrouping(
    placeLevels(wantLevels(value, fields), grouping),
    fields,
  );
}

/** The grouping a list click means: the levels ticked, none, the default, when they are every tag root and nothing else. */
export function toGroupingChange(
  next: readonly string[],
  context: Readonly<{
    fields: readonly EventGroupField[];
    grouping: readonly EventGroupLevel[];
  }>,
): EventGroupLevel[] {
  const { fields, grouping } = context;
  const levels = toGrouping(next, grouping, fields);
  const roots = getRootGrouping(fields);

  // Every tag root and nothing else is the default, which the link leaves out.
  return levels.length === roots.length &&
    levels.every(
      (level, at) => levelKey(level) === levelKey(roots[at] ?? level),
    )
    ? []
    : levels;
}

/**
 * The values ticked for a grouping: each picked tag, or the tags beneath a split parent; none for the default.
 */
export function toGroupValue(
  grouping: readonly EventGroupLevel[],
  fields: readonly EventGroupField[],
  isDefaultGrouping = false,
): string[] {
  const value: string[] = [];

  // Loops rather than callbacks keep the call stacks shallow.
  for (const level of isDefaultGrouping ? [] : grouping) {
    const field = fields.find((candidate) => candidate.id === level.field);

    if (level.tags !== undefined) {
      value.push(...level.tags);
    } else if (field === undefined || field.levels.length === 0) {
      value.push(level.field);
    } else {
      value.push(...listChildTags(field, level.parent));
    }
  }

  return value;
}

/**
 * The levels the ticked values ask for, by key.
 */
export function wantLevels(
  value: readonly string[],
  fields: readonly EventGroupField[],
): Map<string, EventGroupLevel> {
  const ticked = new Set(value);
  const wanted = new Map<string, EventGroupLevel>();

  for (const field of fields) {
    // Every tag ticked, a tag with tags beneath it too, is one group of the level, and nothing above or beneath it comes with it.
    const tags = pickTags(field, ticked);

    if (tags.length > 0) {
      wanted.set(`${field.id}||*`, { field: field.id, tags });
    } else if (ticked.has(field.id)) {
      wanted.set(`${field.id}|`, { field: field.id });
    }
  }

  return wanted;
}

/**
 * The index of the last level of a field, or -1 when it has none.
 */
function lastOfField(
  levels: readonly EventGroupLevel[],
  field: string,
): number {
  let last = -1;

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [index, level] of levels.entries()) {
    if (level.field === field) {
      last = index;
    }
  }

  return last;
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

/**
 * The ticked tags of a field, in tree order.
 */
function pickTags(
  field: EventGroupField,
  ticked: ReadonlySet<string>,
): string[] {
  const tags: string[] = [];

  if (field.id.startsWith(TAG_FIELD_PREFIX)) {
    const root = field.id.slice(TAG_FIELD_PREFIX.length);

    if (ticked.has(root)) {
      tags.push(root);
    }
  }

  // A loop rather than a callback keeps the call stacks shallow.
  for (const value of field.values) {
    if (ticked.has(value.id) && !tags.includes(value.id)) {
      tags.push(value.id);
    }
  }

  return tags;
}

/**
 * Keeps wanted levels in place; a new one follows its field's last, or goes last.
 */
function placeLevels(
  wanted: ReadonlyMap<string, EventGroupLevel>,
  grouping: readonly EventGroupLevel[],
): EventGroupLevel[] {
  const kept: EventGroupLevel[] = [];
  const keptKeys = new Set<string>();

  for (const level of grouping) {
    const key = levelKey(level);
    const next = wanted.get(key);

    if (next !== undefined) {
      kept.push(next);
      keptKeys.add(key);
    }
  }

  for (const [key, level] of wanted) {
    if (!keptKeys.has(key)) {
      const last = lastOfField(kept, level.field);

      kept.splice(last === -1 ? kept.length : last + 1, 0, level);
    }
  }

  return kept;
}
