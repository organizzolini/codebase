import { Injectable } from "@nestjs/common";

import type { FacetRow } from "../../tags.types";
import type {
  EventFacetEntity,
  EventFacetValueEntity,
} from "./event-facet.entities";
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
   * One place a tag sits, naming the other parents it sits under.
   */
  public toFacetValue(
    row: FacetRow,
    parents: ReadonlyMap<string, readonly string[]> | undefined,
  ): GraphQLData<EventFacetValueEntity> {
    const otherParents = [...(parents ?? [])]
      .filter(([parentId]) => parentId !== row.parentId)
      .map(([, names]) => names)
      .toSorted((left, right) =>
        left.join("\u0000") < right.join("\u0000") ? -1 : 1,
      )
      .flatMap((names) => names.slice(-1));

    return {
      count: row.count,
      depth: row.depth,
      icon: row.icon,
      id: row.key,
      isDefaultGroup: row.isDefaultGroup,
      isFilterable: row.isFilterable,
      isGroupable: row.isGroupable,
      isSelectable: row.isSelectable,
      isSortable: row.isSortable,
      name: row.label,
      names: [...row.namesBelowRoot],
      note: row.note,
      parents: otherParents,
      path: row.pathBelowRoot,
      slug: row.slug,
    };
  }
}
