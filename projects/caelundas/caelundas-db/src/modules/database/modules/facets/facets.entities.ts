import { Column, Entity, Index, ViewColumn, ViewEntity } from "typeorm";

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
 * The shape every facet shares, so the interface groups, sorts, filters and selects them alike: tags, measures and metrics.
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
 * A seeded facet that always has an icon and a note: measures and metrics. Tags may lack either.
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

  /** Its identity in every database, such as `sign_zodiac_aries`. */
  @Column("text")
  key!: string;

  /** What it means, in a sentence or so. */
  @Column("text", { nullable: true })
  note?: null | string;

  /** The edges from the tags this one refines. */
  @GraphIncomingEdges("TagEdge")
  parentEdges?: Relation<GraphEdgeRow<Tag>>[];

  /** Its menu heading, or its section in its field. */
  @Column("text", { nullable: true })
  section?: null | string;
}

/**
 * One row of the materialized view `tag_trees`: a tag and one of its descendants, itself included.
 *
 * Every path of `tag_edges` is walked, so a pair appears once however many paths join it. The API reads it, and `refreshViews` refreshes it.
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
