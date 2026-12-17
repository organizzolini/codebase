import { Injectable } from "@nestjs/common";

import type { FacetRow, FacetTag } from "../../tags.types";
import type { EventFacetValueEntity } from "./event-facet-value.entities";
import type { EventFacetEntity } from "./event-facet.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Shapes tag rows into the facets and facet values the API offers.
 */
@Injectable()
export class FacetsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Roots in their rank, as the data orders them; one with no rank follows by name.
   */
  public rankRoots(roots: readonly FacetRow[]): FacetRow[] {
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
  public toFacetRoot(row: FacetRow): GraphQLData<EventFacetEntity> {
    return {
      icon: row.icon,
      id: row.key,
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
  public toFacetTag(row: FacetRow): FacetTag {
    return { icon: row.icon, id: row.key, name: row.name, slug: row.slug };
  }

  /**
   * One place a tag sits, naming the other parents it sits under.
   */
  public toFacetValue(
    row: FacetRow,
    parents: ReadonlyMap<string, string> | undefined,
  ): GraphQLData<EventFacetValueEntity> {
    const otherParents = [...(parents ?? [])]
      .filter(([parentId]) => parentId !== row.parentId)
      .map(([, parentPath]) => parentPath);

    return {
      alsoUnder: otherParents.toSorted(),
      count: row.count,
      depth: row.depth,
      icon: row.icon,
      id: row.key,
      isDefaultGroup: row.isDefaultGroup,
      isFilterable: row.isFilterable,
      isGroupable: row.isGroupable,
      isSelectable: row.isSelectable,
      isSortable: row.isSortable,
      label: row.label,
      name: row.name,
      note: row.note,
      path: row.pathBelowRoot,
      slug: row.slug,
    };
  }
}
