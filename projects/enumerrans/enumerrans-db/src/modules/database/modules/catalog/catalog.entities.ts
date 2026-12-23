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
 * The shape every catalog table shares, so the interface lists, sorts and describes them alike: tags, measures and metrics.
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

/**
 * One row of `oeis_sequences`: an OEIS sequence a tag or a field cites, by its A-number.
 *
 * Seeded; `tag_oeis_sequences` links it to tags.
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
 * One node of the `tags` graph: a category a number can carry, under any number of parents.
 *
 * Seeded. `tag_edges` runs from parent to child, `number_tags` links a number to its tags, and `tag_trees` lists the descendants.
 */
@Entity()
@Graph({ directed: true, edge: "TagEdge", nodes: () => Tag })
@Index("tags_natural_key", ["slug"], { unique: true })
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

  /** Whether the Group menu offers it as a level. */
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
    inner join tag_edges as e on w.descendant_id = e.source_node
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
