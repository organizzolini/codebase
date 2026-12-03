import { Injectable } from "@nestjs/common";

import { compareRankedPaths } from "./modules/natural-order/natural-order.utilities";

import type { EventFacetValueEntity } from "./modules/facets/event-facet-value.entities";
import type { EventFacetEntity } from "./modules/facets/event-facet.entities";
import type { RankedName } from "./modules/natural-order/natural-order.types";
import type { Facet, FacetOperation, FacetRow, FacetTag } from "./tags.types";

/**
 * Owns the tag DAG's reading: the roots and tags a statement's rows make,
 * in rank order with their icons, and the facet a tag and an operation make.
 */
@Injectable()
export class TagsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Each tag's parents, by id, with the path of one appearance of each.
   */
  private collectParents(
    rows: readonly FacetRow[],
  ): Map<string, Map<string, string>> {
    const parentPaths = new Map<string, Map<string, string>>();

    for (const row of rows) {
      if (row.parent_id !== null && row.parent_path !== null) {
        const parents = parentPaths.get(row.id) ?? new Map<string, string>();

        parents.set(
          row.parent_id,
          parents.get(row.parent_id) ?? row.parent_path,
        );
        parentPaths.set(row.id, parents);
      }
    }

    return parentPaths;
  }

  /**
   * A tag root, with no tags beneath it yet.
   */
  private toFacetRoot(row: FacetRow): EventFacetEntity {
    return {
      icon: row.icon,
      id: row.id,
      isDefaultGroup: row.is_default_group,
      isFilterable: row.is_filterable,
      isGroupable: row.is_groupable,
      isSelectable: row.is_selectable,
      isSortable: row.is_sortable,
      name: row.name,
      note: row.note,
      slug: row.slug,
      values: [],
    };
  }

  /**
   * One place a tag sits, naming the other parents it sits under.
   */
  private toFacetValue(
    row: FacetRow,
    parents: ReadonlyMap<string, string> | undefined,
  ): EventFacetValueEntity {
    const otherParents = [...(parents ?? [])]
      .filter(([parentId]) => parentId !== row.parent_id)
      .map(([, parentPath]) => parentPath);

    return {
      alsoUnder: otherParents.toSorted(),
      count: row.count,
      depth: row.depth,
      icon: row.icon,
      id: row.id,
      isDefaultGroup: row.is_default_group,
      isFilterable: row.is_filterable,
      isGroupable: row.is_groupable,
      isSelectable: row.is_selectable,
      isSortable: row.is_sortable,
      name: row.name,
      note: row.note,
      path: row.path_below_root,
      slug: row.slug,
    };
  }

  /**
   * Each level of a rank path beneath the root, with its place among its siblings, so siblings sort as intended.
   */
  private toRankedLevels(rankPath: string): RankedName[] {
    return rankPath
      .split(" / ")
      .slice(1)
      .map((level) => {
        const colon = level.indexOf(":");

        return {
          name: level.slice(colon + 1),
          rank: Number(level.slice(0, colon)),
        };
      });
  }

  // 🌎 Public Methods

  /**
   * Pairs a tag with an operation, the nested facets beneath it if any.
   */
  public pair(
    tag: FacetTag,
    operation: FacetOperation,
    children: readonly Facet[] = [],
  ): Facet {
    return { children, operation, tag };
  }

  /**
   * Assembles the tag roots, each with its tags, one value a path.
   */
  public toFacets(rows: readonly FacetRow[]): EventFacetEntity[] {
    const facets = new Map<string, EventFacetEntity>();
    const levelsByPath = new Map<string, RankedName[]>();
    const parentPaths = this.collectParents(rows);

    // Roots in their rank, as the data orders them; one with no rank follows by name.
    const roots = rows
      .filter((row) => row.depth === 0)
      .toSorted(
        (left, right) =>
          (left.rank === 0 ? Infinity : left.rank) -
            (right.rank === 0 ? Infinity : right.rank) ||
          left.name.localeCompare(right.name),
      );

    for (const root of roots) {
      facets.set(root.id, this.toFacetRoot(root));
    }

    for (const row of rows) {
      if (row.depth !== 0) {
        levelsByPath.set(
          `${row.id}\u0000${row.path_below_root}`,
          this.toRankedLevels(row.tag_rank),
        );
        facets
          .get(row.root_id)
          ?.values.push(this.toFacetValue(row, parentPaths.get(row.id)));
      }
    }

    for (const facet of facets.values()) {
      facet.values.sort((left, right) =>
        compareRankedPaths(
          levelsByPath.get(`${left.id}\u0000${left.path}`) ?? [],
          levelsByPath.get(`${right.id}\u0000${right.path}`) ?? [],
        ),
      );
    }

    return [...facets.values()];
  }
}
