import { Column, Entity, Index } from "typeorm";

import {
  Graph,
  GraphIncomingEdges,
  GraphOutgoingEdges,
} from "@codebase/persistence";

import { FacetEntity } from "./facet.entity";

import type { GraphEdgeRow } from "@codebase/persistence";
import type { Relation } from "typeorm";

/**
 * One node of the `tags` graph: a label an event can carry, under any number of parents.
 *
 * `tag_edges` holds parent to child and `tag_trees` every ancestor; a tag with no parent is a root. The `is_*` flags only shape what menus offer, never what is valid. A name and slug are unique among siblings.
 */
@Entity()
@Graph({ directed: true, edge: "TagEdge", nodes: () => Tag })
@Index("tags_slug", ["slug"])
export class Tag extends FacetEntity {
  /** The edges to the tags this one refines into. */
  @GraphOutgoingEdges("TagEdge")
  childEdges?: Relation<GraphEdgeRow<Tag>>[];

  /** Its lucide icon slug, such as `moon`. */
  @Column("text", { nullable: true })
  icon?: null | string;

  /** Whether events group by the tag when no level is picked. */
  @Column("boolean", { default: true })
  isDefaultGroup!: boolean;

  /** Whether the Filter menu offers the tag as a value. */
  @Column("boolean", { default: true })
  isFilterable!: boolean;

  /** Whether the Group menu offers the tag as a level. */
  @Column("boolean", { default: true })
  isGroupable!: boolean;

  /** Whether the Select menu offers the tag as a column. */
  @Column("boolean", { default: true })
  isSelectable!: boolean;

  /** Whether the Sort menu offers the tag. */
  @Column("boolean", { default: true })
  isSortable!: boolean;

  /** What it means, in a sentence or so. */
  @Column("text", { nullable: true })
  note?: null | string;

  /** The edges from the tags this one refines. */
  @GraphIncomingEdges("TagEdge")
  parentEdges?: Relation<GraphEdgeRow<Tag>>[];
}
