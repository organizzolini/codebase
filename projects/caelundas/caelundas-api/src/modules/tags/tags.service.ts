import { Injectable } from "@nestjs/common";

import { compareRankedPaths } from "./modules/natural-order/natural-order.utilities";
import { ZODIAC_DIMENSIONS, ZODIAC_NAME } from "./tags.constants";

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
   * Moves Element, Modality and Polarity, listed beside Zodiac, inside it after its signs; without Zodiac, unchanged.
   */
  private nestDimensions(facets: readonly Facet[]): Facet[] {
    const kept: Facet[] = [];
    const moved: Facet[] = [];

    for (const facet of facets) {
      if (ZODIAC_DIMENSIONS.includes(facet.tag.name)) {
        moved.push(facet);
      } else {
        kept.push(facet);
      }
    }

    const index = kept.findIndex((facet) => facet.tag.name === ZODIAC_NAME);
    const zodiac = kept[index];

    if (zodiac === undefined || moved.length === 0) {
      return [...facets];
    }

    kept[index] = { ...zodiac, children: [...zodiac.children, ...moved] };

    return kept;
  }

  /**
   * Roots in their rank, as the data orders them; one with no rank follows by name.
   */
  private rankRoots(roots: readonly FacetRow[]): FacetRow[] {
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
   * The part of a tag a facet carries.
   */
  private toFacetTag(row: FacetRow): FacetTag {
    return { icon: row.icon, id: row.id, name: row.name, slug: row.slug };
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
   * The facets of one operation: each tag root a row offers, with the tags one step beneath it that a row offers, Element, Modality and Polarity inside Zodiac.
   */
  public offer(
    rows: readonly FacetRow[],
    operation: FacetOperation,
    isOffered: (row: FacetRow) => boolean,
  ): Facet[] {
    const roots: FacetRow[] = [];
    const steps = new Map<string, FacetRow[]>();

    for (const row of rows) {
      if (!isOffered(row)) {
        continue;
      }

      if (row.depth === 0) {
        roots.push(row);
      } else if (row.depth === 1) {
        steps.set(row.root_id, [...(steps.get(row.root_id) ?? []), row]);
      }
    }

    const facets: Facet[] = [];

    for (const root of this.rankRoots(roots)) {
      const children: Facet[] = [];
      const ranked = (steps.get(root.id) ?? []).toSorted((left, right) =>
        compareRankedPaths(
          this.toRankedLevels(left.tag_rank),
          this.toRankedLevels(right.tag_rank),
        ),
      );

      for (const step of ranked) {
        children.push(this.pair(this.toFacetTag(step), operation));
      }

      facets.push(
        this.pair(
          this.toFacetTag(root),
          operation,
          this.nestDimensions(children),
        ),
      );
    }

    return facets;
  }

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

    const roots = this.rankRoots(rows.filter((row) => row.depth === 0));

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
