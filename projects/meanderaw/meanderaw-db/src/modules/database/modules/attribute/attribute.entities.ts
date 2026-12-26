import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
  Tree,
  TreeChildren,
  TreeParent,
  Unique,
} from "typeorm";

import {
  Describable,
  PostgresqlUpdatableEntity,
  Sluggable,
  Sortable,
} from "@codebase/persistence";

import type { Meander } from "../meander/meander.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of `attributes`: a root such as `size`, a field under a root such as `rows`, or a field's value such as `rows-4`.
 *
 * A meander links to values only. A field's flags say how a query may use it. Its natural key is its `slug`.
 */
@Check(
  "attributes_value_type",
  `"value_type" IS NULL OR ("value_type" IN ('category', 'number') AND "parent_id" IS NOT NULL)`,
)
@Entity({ name: "attributes" })
@Index("attributes_expression_id", ["expressionId"], { unique: true })
@Index("attributes_parent_id", ["parentId"])
@Unique("attributes_natural_key", ["slug"])
export class Attribute extends Sluggable(
  Sortable(Describable(PostgresqlUpdatableEntity)),
  { unique: false },
) {
  /** Its values, when it is a field. */
  @OneToMany(() => Attribute, (attribute) => attribute.parent)
  children?: Relation<Attribute[]>;

  /** The number a required filter on it starts at. */
  @Column("double precision", { nullable: true })
  defaultValue?: null | number;

  /** The root of the tree that combines it from other attributes. */
  @JoinColumn({ name: "expression_id" })
  @ManyToOne("AttributeExpression", { nullable: true, onDelete: "SET NULL" })
  expression?: null | Relation<AttributeExpression>;

  /** The root node of its tree; none for a measured one. */
  @Column("uuid", { nullable: true })
  expressionId?: null | string;

  /** Its lucide icon slug. */
  @Column("text", { nullable: true })
  icon?: null | string;

  /** Whether a filter may name it. */
  @Column("boolean", { default: true })
  isFilterable!: boolean;

  /** Whether a filter must keep it. */
  @Column("boolean", { default: false })
  isFilterRequired!: boolean;

  /** Whether Group offers it. */
  @Column("boolean", { default: false })
  isGroupable!: boolean;

  /** Whether meanders group by it unpicked. */
  @Column("boolean", { default: false })
  isGroupDefault!: boolean;

  /** Whether Select offers it. */
  @Column("boolean", { default: true })
  isSelectable!: boolean;

  /** Whether it is selected unpicked. */
  @Column("boolean", { default: false })
  isSelectedDefault!: boolean;

  /** Whether Sort offers it. */
  @Column("boolean", { default: false })
  isSortable!: boolean;

  /** Whether meanders sort by it unpicked, in rank order. */
  @Column("boolean", { default: false })
  isSortedDefault!: boolean;

  /** Where the attribute is explained. */
  @Column("text", { nullable: true })
  link?: null | string;

  /** The meanders linked to it. */
  @ManyToMany("Meander", "attributes")
  meanders?: Relation<Meander[]>;

  /** What it is called; names repeat. */
  @Column("text")
  name!: string;

  /** The field it is a value of, or its root. */
  @JoinColumn({ name: "parent_id" })
  @ManyToOne(() => Attribute, (attribute) => attribute.children, {
    nullable: true,
    onDelete: "CASCADE",
  })
  parent?: null | Relation<Attribute>;

  /** Its parent's id; none for a root. */
  @Column("uuid", { nullable: true })
  parentId?: null | string;

  /** The script a letter field is listed under. */
  @Column("text", { nullable: true })
  section?: null | string;

  /** The number a value stands for. */
  @Column("double precision", { nullable: true })
  value?: null | number;

  /** An attribute's kind, `category` or `number`; else none. */
  @Column("text", { nullable: true })
  valueType?: null | string;
}

/**
 * One node of the tree that defines a combined attribute, in `attribute_expressions`: an attribute, a number, or an operator over its children.
 *
 * A closure-table tree: an attribute's `expression_id` names its root, and `position` orders operands. No column identifies a node, so its natural key is its id.
 */
@Check(
  "attribute_expressions_kind",
  `("kind" = 'attribute' AND "attribute_id" IS NOT NULL) OR ("kind" = 'number' AND "value" IS NOT NULL) OR ("kind" = 'operator' AND "operator" IS NOT NULL)`,
)
@Entity({ name: "attribute_expressions" })
@Index("attribute_expressions_parent_position", ["parentId", "position"], {
  unique: true,
  where: `"parent_id" IS NOT NULL`,
})
@Index("attribute_expressions_natural_key", ["id"], { unique: true })
@Tree("closure-table", {
  ancestorColumnName: () => "ancestor_id",
  descendantColumnName: () => "descendant_id",
})
export class AttributeExpression extends PostgresqlUpdatableEntity {
  /** The attribute an attribute node reads. */
  @JoinColumn({ name: "attribute_id" })
  @ManyToOne(() => Attribute, { nullable: true, onDelete: "RESTRICT" })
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
