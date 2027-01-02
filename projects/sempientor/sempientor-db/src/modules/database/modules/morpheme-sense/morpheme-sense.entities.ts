import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Morpheme } from "../morpheme/morpheme.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One distinct sense of a morpheme, discovered from the words split on it.
 *
 * The natural key is the morpheme and position, so a rerun updates a sense in place. The definition stays null until a model induces it.
 */
@Entity({
  comment: "One induced sense of a morpheme, with its induced definition",
  name: "morpheme_senses",
})
@Unique("morpheme_senses_morpheme_position", ["morphemeId", "position"])
export class MorphemeSense extends PostgresqlUpdatableEntity {
  @Column("text", {
    comment: "The induced definition of the sense, null until it is induced",
    nullable: true,
  })
  definition?: null | string;

  @Column({
    comment:
      "The normalized mean of the member word senses, null until induced",
    length: 4096,
    nullable: true,
    select: false,
    type: "halfvec",
  })
  embedding?: null | number[];

  @Column("text", {
    comment: "The model that embedded the member word senses, null if none",
    nullable: true,
  })
  embeddingModel?: null | string;

  @Column("text", {
    comment: "The model that induced the definition, null until it is induced",
    nullable: true,
  })
  inducedModel?: null | string;

  @Column("text", {
    comment: "The implementation that induced the definition, null if none",
    nullable: true,
  })
  inducedVersion?: null | string;

  @JoinColumn({ name: "morpheme_id" })
  @ManyToOne(() => Morpheme, { nullable: false, onDelete: "CASCADE" })
  morpheme?: Relation<Morpheme>;

  @Column("uuid", { comment: "The morpheme this is a sense of" })
  @Index("morpheme_senses_morpheme_id")
  morphemeId!: string;

  @Column("smallint", {
    comment: "Zero-based place of the sense among its morpheme's senses",
  })
  position!: number;

  @Column("text", {
    array: true,
    comment: "The parts of speech most of its member words have",
  })
  selectedPartsOfSpeech!: string[];
}
