import { createElement } from "react";

import { listOfferedValues } from "../calendar-filters/components/event-filter-model/event-filter-fields.utilities";
import { TagIcon } from "../tag-icon/tag-icon";

import { GROUP_MENU, TAG_PARENT } from "./calendar-group-strip.constants";
import {
  describeTagItems,
  dropListedRows,
  nestTagItems,
  pickCandidates,
  toFieldItem,
  toTagItemRows,
} from "./components/calendar-group-strip-items/calendar-group-strip-items.utilities";
import {
  DERIVED_EDGES,
  TEMPORALITY_ROOT,
} from "./components/event-group-model/event-groups.constants";

import type { TagItemsMenu } from "./calendar-group-strip.types";
import type {
  DerivedEdge,
  EventGroupField,
} from "./components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🌎 Public Functions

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
      (field.edge === undefined ? roots : edges[field.edge]).push(item);
    }
  }

  return attachEdgeRows(roots, edges);
}

// 🔏 Private Functions
