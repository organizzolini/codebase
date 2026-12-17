import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  ViewColumn,
  ViewEntity,
} from "typeorm";

import {
  Graph,
  GraphIncomingEdges,
  GraphLabel,
  GraphOutgoingEdges,
  PostgresqlUpdatableEntity,
} from "@codebase/persistence";

import type { GraphEdgeRow } from "@codebase/persistence";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * The shape every facet shares, so the interface groups, sorts, filters and selects them alike: tags, dimensions, groups, measures and metrics.
 *
 * Each is addressed by its `slug`, labelled by its `name` and ordered by its `rank`.
 */
export abstract class FacetEntity extends PostgresqlUpdatableEntity {
  /** What it is called. */
  @Column("text")
  @GraphLabel()
  name!: string;

  /** Its place among its siblings, lowest first. */
  @Column("smallint", { default: 0 })
  rank!: number;

  /** Its machine-readable name, such as `aspect`. */
  @Column("text")
  slug!: string;
}

/**
 * A seeded facet that always has an icon and a note: dimensions, groups, measures and metrics. Tags may lack either.
 */
export abstract class CatalogEntity extends FacetEntity {
  /** Its lucide icon slug. */
  @Column("text")
  icon!: string;

  /** What it means, in a sentence. */
  @Column("text")
  note!: string;
}

/**
 * One row of `dimensions`: a way events are sliced, such as a name, a day or a tag.
 *
 * Seeded. Time dimensions form a graph in `dimension_edges`, the coarser the parent: year over month, month over day. `name` and `tag` are flat.
 */
@Entity()
@Graph({ directed: true, edge: "DimensionEdge", nodes: () => Dimension })
@Index("dimensions_natural_key", ["slug"], { unique: true })
export class Dimension extends CatalogEntity {
  /** The edges to the finer dimensions this one rolls up. */
  @GraphOutgoingEdges("DimensionEdge")
  childEdges?: Relation<GraphEdgeRow<Dimension>>[];

  /** The edges from the coarser dimensions this one rolls up into. */
  @GraphIncomingEdges("DimensionEdge")
  parentEdges?: Relation<GraphEdgeRow<Dimension>>[];
}

/**
 * One row of the `groups` table: a set of dimensions, such as a day, a tag, or a day and a tag together.
 *
 * Reference data the migration seeds; `group_dimensions` lists the dimensions of each. A filter instantiates one group by pinning a value for each of its dimensions.
 */
@Entity()
@Index("groups_natural_key", ["slug"], { unique: true })
export class Group extends CatalogEntity {}

/**
 * One node of the `tags` graph: a label an event can carry, under any number of parents.
 *
 * `tag_edges` holds parent to child and `tag_trees` every ancestor. Its natural key is `key`, its slugs along its shortest path, because `slug` repeats across the tree.
 */
@Entity()
@Graph({ directed: true, edge: "TagEdge", nodes: () => Tag })
@Index("tags_slug", ["slug"])
@Index("tags_natural_key", ["key"], { unique: true })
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

  /** Its identity in every database, such as `sign/zodiac/aries`. */
  @Column("text")
  key!: string;

  /** What it means, in a sentence or so. */
  @Column("text", { nullable: true })
  note?: null | string;

  /** The edges from the tags this one refines. */
  @GraphIncomingEdges("TagEdge")
  parentEdges?: Relation<GraphEdgeRow<Tag>>[];
}

/**
 * One row of `filters`: a group instantiated, pinning one value.
 *
 * A day filter pins a `date`; a tag filter pins a `tag_id` and sits beneath its day's filter, never another tag's, since a tag may have several parents.
 */
@Entity()
@Index(
  "filters_natural_key",
  ["groupId", "date", "tagId", "eventName", "slug"],
  {
    unique: true,
  },
)
@Index("filters_parent_id", ["parentId"])
export class Filter extends PostgresqlUpdatableEntity {
  /** The day it pins, or the day of the filter it narrows. */
  @Column("date", { nullable: true })
  date?: null | string;

  /** The event name it pins, for a group with the name dimension. */
  @Column("text", { nullable: true })
  eventName?: null | string;

  @JoinColumn({ name: "group_id" })
  @ManyToOne(() => Group, { onDelete: "RESTRICT" })
  group?: Relation<Group>;

  /** The group it instantiates. */
  @Column("uuid")
  groupId!: string;

  /** Its lucide icon slug, when it has one of its own. */
  @Column("text", { nullable: true })
  icon?: null | string;

  /** What it is called, when it needs a name. */
  @Column("text", { nullable: true })
  name?: null | string;

  /** What it selects, in a sentence, when that needs saying. */
  @Column("text", { nullable: true })
  note?: null | string;

  @JoinColumn({ name: "parent_id" })
  @ManyToOne(() => Filter, { nullable: true, onDelete: "CASCADE" })
  parent?: null | Relation<Filter>;

  /** The filter it narrows, or null for a scope. */
  @Column("uuid", { nullable: true })
  parentId?: null | string;

  /** Its key, when it needs one. */
  @Column("text", { nullable: true })
  slug?: null | string;

  @JoinColumn({ name: "tag_id" })
  @ManyToOne(() => Tag, { nullable: true, onDelete: "CASCADE" })
  tag?: null | Relation<Tag>;

  /** The tag it pins, for a group with the tag dimension. */
  @Column("uuid", { nullable: true })
  tagId?: null | string;
}

/**
 * One row of the `group_dimensions` join table: a dimension a group is a set of.
 *
 * The key is the pair, so a group holds a dimension once; both sides cascade on delete.
 */
@Entity()
@Index("group_dimensions_group_id_dimension_id", ["groupId", "dimensionId"])
export class GroupDimension {
  @JoinColumn({ name: "dimension_id" })
  @ManyToOne(() => Dimension, { onDelete: "CASCADE" })
  dimension?: Relation<Dimension>;

  /** The dimension in the group. */
  @PrimaryColumn("uuid")
  dimensionId!: string;

  @JoinColumn({ name: "group_id" })
  @ManyToOne(() => Group, { onDelete: "CASCADE" })
  group?: Relation<Group>;

  /** The group. */
  @PrimaryColumn("uuid")
  groupId!: string;
}

/**
 * One row of the materialized view `tag_trees`: a tag and one of its descendants, itself included.
 *
 * Every path of `tag_edges` is walked, so a pair appears once however many paths join it. The metrics refresh refreshes it first.
 */
@Index("tag_trees_ancestor_id_descendant_id", ["ancestorId", "descendantId"], {
  unique: true,
})
@Index("tag_trees_descendant_id", ["descendantId"])
@ViewEntity({
  expression: `with recursive walk as (
    select id as ancestor_id, id as descendant_id from tags
    union
    select w.ancestor_id, e.target_node
    from walk as w
    inner join tag_edges as e on e.source_node = w.descendant_id
)
select ancestor_id, descendant_id from walk`,
  materialized: true,
  name: "tag_trees",
})
export class TagTree {
  /** The tag that holds the descendant. */
  @ViewColumn()
  ancestorId!: string;

  /** The tag beneath, or the ancestor itself. */
  @ViewColumn()
  descendantId!: string;
}
