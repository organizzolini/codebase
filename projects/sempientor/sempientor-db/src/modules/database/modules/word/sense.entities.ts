import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Word } from "./word.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One definition of a word, in the order the dictionary lists it.
 *
 * The natural key is the word and position, so re-ingesting an entry updates a sense in place.
 */
@Entity({
  comment: "One definition of an attested word, with its examples",
  name: "senses",
})
@Unique("senses_natural_key", ["word", "position"])
export class Sense extends PostgresqlUpdatableEntity {
  @Column({
    comment:
      "The sense's embedding at full width, null until the sense is embedded",
    length: 4096,
    nullable: true,
    select: false,
    type: "halfvec",
  })
  embedding?: null | number[];

  @Column("smallint", {
    comment: "How many dimensions the embedding model returned, null if none",
    nullable: true,
  })
  embeddingDimensions?: null | number;

  @Column("text", {
    comment: "The model that embedded the sense, null until it is embedded",
    nullable: true,
  })
  embeddingModel?: null | string;

  @Column("text", {
    comment: "The implementation that embedded the sense, null if none",
    nullable: true,
  })
  embeddingVersion?: null | string;

  @Column("text", {
    array: true,
    comment: "Example sentences of the sense, empty when the source has none",
    default: () => "'{}'",
  })
  examples!: string[];

  @Column("text", { comment: "The definition text of the sense" })
  gloss!: string;

  @Column("smallint", {
    comment: "Zero-based place of the sense among its word's senses",
  })
  position!: number;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, (word) => word.senses, {
    nullable: false,
    onDelete: "CASCADE",
  })
  word?: Relation<Word>;

  @Column("uuid", { comment: "The word this sense belongs to" })
  wordId!: string;
}
