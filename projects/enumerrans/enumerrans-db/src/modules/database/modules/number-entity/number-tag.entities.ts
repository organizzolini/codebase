import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";

import { Tag } from "../tag/tag.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of `number_tags`: a tag a number carries.
 *
 * `value` has no foreign key to `numbers`; the tag is deleted with its links.
 */
@Entity({
  comment: "One tag a number carries",
  name: "number_tags",
})
@Index("number_tags_tag_id_value", ["tagId", "value"])
export class NumberTag {
  @JoinColumn({ name: "tag_id" })
  @ManyToOne(() => Tag, { onDelete: "CASCADE" })
  tag?: Relation<Tag>;

  /** The tag carried. */
  @PrimaryColumn("uuid")
  tagId!: string;

  /** The number that carries it. */
  @PrimaryColumn("bigint")
  value!: string;
}
