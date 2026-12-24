import { Injectable } from "@nestjs/common";

import type { TagNode } from "../../tags.types";
import type {
  EventFacetEntity,
  EventFacetValueEntity,
} from "./event-facet.entities";
import type { GraphQLData } from "@codebase/interface";

/**
 * Shapes tags into the facets and facet values the API offers.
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
   * Fields in their rank, as the data orders them; one with no rank follows by name.
   */
  public rankRoots(roots: readonly TagNode[]): TagNode[] {
    return roots.toSorted(
      (left, right) =>
        (left.rank === 0 ? Infinity : left.rank) -
          (right.rank === 0 ? Infinity : right.rank) ||
        left.name.localeCompare(right.name),
    );
  }

  /**
   * A field, with no values yet.
   */
  public toFacetRoot(node: TagNode): GraphQLData<EventFacetEntity> {
    return {
      icon: node.icon,
      id: node.key,
      isDefaultGroup: node.isDefaultGroup,
      isFilterable: node.isFilterable,
      isGroupable: node.isGroupable,
      isSelectable: node.isSelectable,
      isSortable: node.isSortable,
      name: node.name,
      note: node.note,
      section: node.section,
      slug: node.slug,
      values: [],
    };
  }

  /**
   * One value of a field, with the events that carry it.
   */
  public toFacetValue(
    node: TagNode,
    count: number,
  ): GraphQLData<EventFacetValueEntity> {
    return {
      count,
      depth: 1,
      icon: node.icon,
      id: node.key,
      isDefaultGroup: node.isDefaultGroup,
      isFilterable: node.isFilterable,
      isGroupable: node.isGroupable,
      isSelectable: node.isSelectable,
      isSortable: node.isSortable,
      name: node.label,
      names: [node.name],
      note: node.note,
      parents: [],
      path: node.slug,
      section: node.section,
      slug: node.slug,
    };
  }
}
