import { Column, Entity, Index, Unique } from "typeorm";

import {
  Graph,
  GraphIncomingEdges,
  GraphOutgoingEdges,
} from "@codebase/persistence";

import { FacetEntity } from "../facet-entity/facet-entity.entities";

import type { GraphEdgeRow } from "@codebase/persistence";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * An attribute: a field, such as Body, or a value of one field, such as Mars.
 *
 * `attribute_edges` holds parent to child and `attribute_trees` every ancestor. Its natural key is `key`, its field's slug and its own, because `slug` repeats across fields.
 */
@Entity({
  comment: "A field that describes calendar events, or one of its values",
  name: "attributes",
})
@Graph({ directed: true, edge: "AttributeEdge", nodes: () => Attribute })
@Index("attributes_slug", ["slug"])
@Unique("attributes_natural_key", ["key"])
export class Attribute extends FacetEntity {
  /** The edges to the attributes this one refines into. */
  @GraphOutgoingEdges("AttributeEdge")
  childEdges?: Relation<GraphEdgeRow<Attribute>>[];

  /** Its lucide icon slug, such as `moon`. */
  @Column("text", { nullable: true })
  icon?: null | string;

  /** Whether events group by the attribute when no facet is picked. */
  @Column("boolean", { default: true })
  isDefaultGroup!: boolean;

  /** Whether the Filter menu offers the attribute as a value. */
  @Column("boolean", { default: true })
  isFilterable!: boolean;

  /** Whether the Group menu offers the attribute as a facet. */
  @Column("boolean", { default: true })
  isGroupable!: boolean;

  /** Whether the Select menu offers the attribute as a column. */
  @Column("boolean", { default: true })
  isSelectable!: boolean;

  /** Whether the Sort menu offers the attribute. */
  @Column("boolean", { default: true })
  isSortable!: boolean;

  /** Its identity in every database, such as `sign_aries`. */
  @Column("text")
  key!: string;

  /** What it means, in a sentence or so. */
  @Column("text", { nullable: true })
  note?: null | string;

  /** The edges from the attributes this one refines. */
  @GraphIncomingEdges("AttributeEdge")
  parentEdges?: Relation<GraphEdgeRow<Attribute>>[];

  /** Its menu heading, or its section in its field. */
  @Column("text", { nullable: true })
  section?: null | string;
}
