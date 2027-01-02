import { Column, Entity, Unique } from "typeorm";

import {
  Graph,
  GraphIncomingEdges,
  GraphOutgoingEdges,
} from "@codebase/persistence";

import { CatalogEntity } from "../catalog-entity/catalog-entity.entities";

import type { GraphEdgeRow } from "@codebase/persistence";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One node of the `tags` graph: a category a number can carry, under any number of parents.
 *
 * Seeded. `tag_edges` runs from parent to child, `number_tags` links a number to its tags, and `tag_trees` lists the descendants.
 */
@Entity({
  comment: "One category a number can carry",
  name: "tags",
})
@Graph({ directed: true, edge: "TagEdge", nodes: () => Tag })
@Unique("tags_natural_key", ["slug"])
export class Tag extends CatalogEntity {
  /** The edges to the tags this one refines into. */
  @GraphOutgoingEdges("TagEdge")
  childEdges?: Relation<GraphEdgeRow<Tag>>[];

  /** Whether menus show it but refuse it, having no known members. */
  @Column("boolean", { default: false })
  isDisabled!: boolean;

  /** Whether the Filter menu offers it as a value. */
  @Column("boolean", { default: true })
  isFilterable!: boolean;

  /** Whether the Group menu offers it as a facet. */
  @Column("boolean", { default: true })
  isGroupable!: boolean;

  /** Whether the Select menu offers it as a column. */
  @Column("boolean", { default: true })
  isSelectable!: boolean;

  /** Whether the Sort menu offers it. */
  @Column("boolean", { default: true })
  isSortable!: boolean;

  /** The edges from the tags this one refines. */
  @GraphIncomingEdges("TagEdge")
  parentEdges?: Relation<GraphEdgeRow<Tag>>[];
}
