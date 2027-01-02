import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Tree,
  TreeChildren,
  TreeParent,
  Unique,
} from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import type { Attribute } from "./attribute.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One node of the tree that defines a combined attribute, in `attribute_expressions`: an attribute, a number, or an operator over its children.
 *
 * A closure-table tree: an attribute's `expression_id` names its root, and `position` orders operands. No column identifies a node, so its natural key is its id.
 */
@Check(
  "attribute_expressions_kind",
  `("kind" = 'attribute' AND "attribute_id" IS NOT NULL) OR ("kind" = 'number' AND "value" IS NOT NULL) OR ("kind" = 'operator' AND "operator" IS NOT NULL)`,
)
@Entity({
  comment: "One node of a combined attribute's expression tree",
  name: "attribute_expressions",
})
@Index("attribute_expressions_parent_position", ["parentId", "position"], {
  unique: true,
  where: `"parent_id" IS NOT NULL`,
})
@Tree("closure-table", {
  ancestorColumnName: () => "ancestor_id",
  descendantColumnName: () => "descendant_id",
})
@Unique("attribute_expressions_natural_key", ["id"])
export class AttributeExpression extends PostgresqlUpdatableEntity {
  /** The attribute an attribute node reads. */
  @JoinColumn({ name: "attribute_id" })
  @ManyToOne("Attribute", { nullable: true, onDelete: "RESTRICT" })
  attribute?: null | Relation<Attribute>;

  /** Its id. */
  @Column("uuid", { nullable: true })
  attributeId?: null | string;

  @TreeChildren()
  children?: AttributeExpression[];

  /** What the node is: `attribute`, `number` or `operator`. */
  @Column("text")
  kind!: string;

  /** The operator of an operator node, such as `divide`. */
  @Column("text", { nullable: true })
  operator?: null | string;

  @JoinColumn({ name: "parent_id" })
  @TreeParent({ onDelete: "CASCADE" })
  parent?: AttributeExpression | null;

  /** The node it is an operand of, or none for the root. */
  @Column("uuid", { nullable: true })
  parentId?: null | string;

  /** Its place among its siblings, the operand order. */
  @Column("smallint")
  position!: number;

  /** The number of a number node. */
  @Column("double precision", { nullable: true })
  value?: null | number;
}
