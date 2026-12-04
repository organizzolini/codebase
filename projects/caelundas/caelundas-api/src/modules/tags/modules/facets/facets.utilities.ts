import { PATH_SEPARATOR } from "../../tags.constants";

import type { FacetRow, FacetTag } from "../../tags.types";
import type { RankedName } from "../natural-order/natural-order.types";
import type { EventFacetValueEntity } from "./event-facet-value.entities";
import type { EventFacetEntity } from "./event-facet.entities";

// 🌎 Public Functions

/**
 * Roots in their rank, as the data orders them; one with no rank follows by name.
 */
export function rankRoots(roots: readonly FacetRow[]): FacetRow[] {
  return roots.toSorted(
    (left, right) =>
      (left.rank === 0 ? Infinity : left.rank) -
        (right.rank === 0 ? Infinity : right.rank) ||
      left.name.localeCompare(right.name),
  );
}

/**
 * A tag root, with no tags beneath it yet.
 */
export function toFacetRoot(row: FacetRow): EventFacetEntity {
  return {
    icon: row.icon,
    id: row.id,
    isDefaultGroup: row.isDefaultGroup,
    isFilterable: row.isFilterable,
    isGroupable: row.isGroupable,
    isSelectable: row.isSelectable,
    isSortable: row.isSortable,
    name: row.name,
    note: row.note,
    slug: row.slug,
    values: [],
  };
}

/**
 * The part of a tag a facet carries.
 */
export function toFacetTag(row: FacetRow): FacetTag {
  return { icon: row.icon, id: row.id, name: row.name, slug: row.slug };
}

/**
 * One place a tag sits, naming the other parents it sits under.
 */
export function toFacetValue(
  row: FacetRow,
  parents: ReadonlyMap<string, string> | undefined,
): EventFacetValueEntity {
  const otherParents = [...(parents ?? [])]
    .filter(([parentId]) => parentId !== row.parentId)
    .map(([, parentPath]) => parentPath);

  return {
    alsoUnder: otherParents.toSorted(),
    count: row.count,
    depth: row.depth,
    icon: row.icon,
    id: row.id,
    isDefaultGroup: row.isDefaultGroup,
    isFilterable: row.isFilterable,
    isGroupable: row.isGroupable,
    isSelectable: row.isSelectable,
    isSortable: row.isSortable,
    name: row.name,
    note: row.note,
    path: row.pathBelowRoot,
    slug: row.slug,
  };
}

/**
 * Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
 */
export function toRankedLevels(rankPath: string): RankedName[] {
  return rankPath
    .split(PATH_SEPARATOR)
    .slice(1)
    .map((level) => {
      const colon = level.indexOf(":");

      return {
        name: level.slice(colon + 1),
        rank: Number(level.slice(0, colon)),
      };
    });
}
