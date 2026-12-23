import {
  Check,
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
 * The shape every catalog table shares, so the interface lists, sorts and describes them alike: tags, groups, measures and metrics.
 *
 * Each is addressed by its `slug`, labelled by its `name` and ordered by its `rank`.
 */
export abstract class CatalogEntity extends PostgresqlUpdatableEntity {
  /** What it is called. */
  @Column("text")
  @GraphLabel()
  name!: string;

  /** What it means, in a sentence. */
  @Column("text")
  note!: string;

  /** Its place among its siblings, lowest first. */
  @Column("smallint", { default: 0 })
  rank!: number;

  /** Its machine-readable name, such as `abundant`. */
  @Column("text")
  slug!: string;
}

/** A catalog row the menus offer: whether each menu lists it. */
export abstract class MenuEntity extends CatalogEntity {
  /** Whether the Filter menu offers it as a value. */
  @Column("boolean", { default: true })
  isFilterable!: boolean;

  /** Whether the Group menu offers it as a level. */
  @Column("boolean", { default: true })
  isGroupable!: boolean;

  /** Whether the Select menu offers it as a column. */
  @Column("boolean", { default: true })
  isSelectable!: boolean;

  /** Whether the Sort menu offers it. */
  @Column("boolean", { default: true })
  isSortable!: boolean;
}

/**
 * One node of the `tags` graph: a category a number can carry, under any number of parents.
 *
 * Seeded. `tag_edges` runs from parent to child, `number_tags` links a number to its tags, and `tag_trees` lists the descendants.
 */
@Entity()
@Graph({ directed: true, edge: "TagEdge", nodes: () => Tag })
@Index("tags_natural_key", ["slug"], { unique: true })
export class Tag extends MenuEntity {
  /** The edges to the tags this one refines into. */
  @GraphOutgoingEdges("TagEdge")
  childEdges?: Relation<GraphEdgeRow<Tag>>[];

  /** Whether the menus show it but refuse to pick it, as it has no known members. */
  @Column("boolean", { default: false })
  isDisabled!: boolean;

  /** The edges from the tags this one refines. */
  @GraphIncomingEdges("TagEdge")
  parentEdges?: Relation<GraphEdgeRow<Tag>>[];
}

/**
 * One row of `groups`: a way to slice the numbers, whose filters are its values.
 *
 * Seeded. `group_edges` runs finer to coarser. A `tag` group's filters are the tags `enumerrans-core` lists for it, a `field-*` group the column `field`, a `*-range` group buckets by `width`.
 */
@Check(
  "groups_kind",
  `"kind" in ('field-range', 'field-value', 'number-range', 'tag')`,
)
@Entity()
@Graph({ directed: true, edge: "GroupEdge", nodes: () => Group })
@Index("groups_natural_key", ["slug"], { unique: true })
export class Group extends MenuEntity {
  /** The edges to the coarser groups this one rolls up into. */
  @GraphOutgoingEdges("GroupEdge")
  coarserEdges?: Relation<GraphEdgeRow<Group>>[];

  /** The numbers column a `field-*` group reads. */
  @Column("text", { nullable: true })
  field?: null | string;

  /** The edges from the finer groups that roll up into this one. */
  @GraphIncomingEdges("GroupEdge")
  finerEdges?: Relation<GraphEdgeRow<Group>>[];

  /** `tag`, `field-value`, `field-range` or `number-range`. */
  @Column("text")
  kind!: string;

  @JoinColumn({ name: "tag_id" })
  @ManyToOne(() => Tag, { nullable: true, onDelete: "RESTRICT" })
  tag?: null | Relation<Tag>;

  /** Always null: a `tag` group's filters come from `enumerrans-core`. */
  @Column("uuid", { nullable: true })
  tagId?: null | string;

  /** The bucket size of a `*-range` group. */
  @Column("double precision", { nullable: true })
  width?: null | number;
}

/**
 * One row of `oeis_sequences`: an OEIS sequence a tag, a group or a field cites, by its A-number.
 *
 * Seeded; `tag_oeis_sequences` and `group_oeis_sequences` link it.
 */
@Entity()
export class OeisSequence {
  /** Its A-number, such as `A000040`. */
  @PrimaryColumn("text")
  id!: string;

  /** What the sequence is called. */
  @Column("text")
  name!: string;

  /** What it means here, in a sentence. */
  @Column("text")
  note!: string;

  /** Its place in the catalog, lowest first. */
  @Column("smallint", { default: 0 })
  rank!: number;
}

/**
 * One row of `group_oeis_sequences`: an OEIS sequence a group cites. The key is the pair; both sides cascade on delete.
 */
@Entity()
export class GroupOeisSequence {
  @JoinColumn({ name: "group_id" })
  @ManyToOne(() => Group, { onDelete: "CASCADE" })
  group?: Relation<Group>;

  /** The group that cites it. */
  @PrimaryColumn("uuid")
  groupId!: string;

  @JoinColumn({ name: "oeis_sequence_id" })
  @ManyToOne(() => OeisSequence, { onDelete: "CASCADE" })
  oeisSequence?: Relation<OeisSequence>;

  /** The sequence cited. */
  @PrimaryColumn("text")
  oeisSequenceId!: string;
}

/**
 * One row of `tag_oeis_sequences`: an OEIS sequence a tag cites. The key is the pair; both sides cascade on delete.
 */
@Entity()
export class TagOeisSequence {
  @JoinColumn({ name: "oeis_sequence_id" })
  @ManyToOne(() => OeisSequence, { onDelete: "CASCADE" })
  oeisSequence?: Relation<OeisSequence>;

  /** The sequence cited. */
  @PrimaryColumn("text")
  oeisSequenceId!: string;

  @JoinColumn({ name: "tag_id" })
  @ManyToOne(() => Tag, { onDelete: "CASCADE" })
  tag?: Relation<Tag>;

  /** The tag that cites it. */
  @PrimaryColumn("uuid")
  tagId!: string;
}

/**
 * One row of the view `tag_trees`: a tag and one of its descendants, itself included.
 *
 * Every path of `tag_edges` is walked, so a pair appears once however many paths join it.
 */
@ViewEntity({
  expression: `with recursive walk as (
    select id as ancestor_id, id as descendant_id from tags
    union
    select w.ancestor_id, e.target_node
    from walk as w
    inner join tag_edges as e on e.source_node = w.descendant_id
)
select ancestor_id, descendant_id from walk`,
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
