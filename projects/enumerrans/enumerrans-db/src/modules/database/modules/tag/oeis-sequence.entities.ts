import { Column, Entity, PrimaryColumn } from "typeorm";

// 🧬 Entities

/**
 * One row of `oeis_sequences`: an OEIS sequence a tag or a field cites, by its A-number.
 *
 * Seeded; `tag_oeis_sequences` links it to tags.
 */
@Entity({
  comment: "One OEIS sequence a tag or field cites",
  name: "oeis_sequences",
})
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
