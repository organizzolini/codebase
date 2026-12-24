import {
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from "typeorm";

import {
  Graph,
  GraphIncomingEdges,
  GraphLabel,
  GraphOutgoingEdges,
} from "@codebase/persistence";

import {
  BIGINT_NUMBER_TRANSFORMER,
  TAG_EDGE_ENTITY,
} from "../../database.constants";

import type { GraphEdgeRow } from "@codebase/persistence";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One link of the `meander_tags` bridge: a meander, by its number, and a tag it carries.
 *
 * No foreign keys: checking tens of millions of rows would not fit a draw's transaction, nor could `meanders` be truncated.
 */
@Entity({ name: "meander_tags" })
@Index("meander_tags_tag_id_meander_number", ["tagId", "meanderNumber"])
export class MeanderTag {
  /** The meander's `number`. */
  @PrimaryColumn({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  meanderNumber!: number;

  /** The tag's `id`. */
  @PrimaryColumn({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  tagId!: number;
}

/**
 * One node of the `tags` graph: an attribute of a meander, or a value of one, under any number of parents.
 *
 * `tag_edges` holds parent to child, `tag_trees` every ancestor. Its natural key is its `slug`; `meander_tags` joins by its whole-number id.
 */
@Entity({ name: "tags" })
@Graph({ directed: true, edge: TAG_EDGE_ENTITY, nodes: () => Tag })
@Index("tags_natural_key", ["slug"], { unique: true })
export class Tag {
  /** The edges to the tags this one refines into. */
  @GraphOutgoingEdges(TAG_EDGE_ENTITY)
  childEdges?: Relation<GraphEdgeRow<Tag>>[];

  /** When the row was created. */
  @CreateDateColumn({ type: "timestamptz" })
  createdAt!: Date;

  /** Who created it. */
  @Column("uuid", { nullable: true })
  createdBy?: null | string;

  /** Where the attribute is explained. */
  @Column("text", { nullable: true })
  documentationUrl?: null | string;

  /** How it is computed. */
  @Column("text", { nullable: true })
  formula?: null | string;

  /** Its lucide icon slug. */
  @Column("text", { nullable: true })
  icon?: null | string;

  /** Its identity, a whole number. */
  @Generated("identity")
  @PrimaryColumn({
    generatedIdentity: "BY DEFAULT",
    transformer: BIGINT_NUMBER_TRANSFORMER,
    type: "bigint",
  })
  id!: number;

  /** Whether meanders group by it unpicked. */
  @Column("boolean", { default: true })
  isDefaultGroup!: boolean;

  /** Whether Filter offers it. */
  @Column("boolean", { default: true })
  isFilterable!: boolean;

  /** Whether Group offers it. */
  @Column("boolean", { default: true })
  isGroupable!: boolean;

  /** Whether a filter must keep it. */
  @Column("boolean", { default: false })
  isRequired!: boolean;

  /** Whether Select offers it. */
  @Column("boolean", { default: true })
  isSelectable!: boolean;

  /** Whether Sort offers it. */
  @Column("boolean", { default: true })
  isSortable!: boolean;

  /** Its slugs along its path. */
  @Column("text")
  key!: string;

  /** What it is called. */
  @Column("text")
  @GraphLabel()
  name!: string;

  /** What it means, in a sentence. */
  @Column("text", { nullable: true })
  note?: null | string;

  /** The edges from the tags this one refines. */
  @GraphIncomingEdges(TAG_EDGE_ENTITY)
  parentEdges?: Relation<GraphEdgeRow<Tag>>[];

  /** Its place among siblings. */
  @Column("smallint", { default: 0 })
  rank!: number;

  /** Its machine-readable name. */
  @Column("text")
  slug!: string;

  /** When it last changed. */
  @UpdateDateColumn({ type: "timestamptz" })
  updatedAt!: Date;

  /** Who last changed it. */
  @Column("uuid", { nullable: true })
  updatedBy?: null | string;

  /** The number a value tag stands for. */
  @Column("double precision", { nullable: true })
  value?: null | number;
}

/**
 * One row of the `tag_trees` table: a tag and one of its descendants, itself included.
 *
 * A table, not a materialized view: `refreshTagTrees` rewrites it in a draw's transaction, so readers see links and trees change together.
 */
@Entity({ name: "tag_trees" })
@Index("tag_trees_descendant_id", ["descendantId"])
export class TagTree {
  /** The tag above. */
  @PrimaryColumn({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  ancestorId!: number;

  /** The tag beneath. */
  @PrimaryColumn({ transformer: BIGINT_NUMBER_TRANSFORMER, type: "bigint" })
  descendantId!: number;
}
