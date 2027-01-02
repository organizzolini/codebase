import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";

import { OeisSequence } from "./oeis-sequence.entities";
import { Tag } from "./tag.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One row of `tag_oeis_sequences`: an OEIS sequence a tag cites. The key is the pair; both sides cascade on delete.
 */
@Entity({
  comment: "One OEIS sequence a tag cites",
  name: "tag_oeis_sequences",
})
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
