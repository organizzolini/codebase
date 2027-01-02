import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { COUNT_TRANSFORMER } from "./morpheme.constants";
import { Morpheme } from "./morpheme.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * How many words split on a morpheme, per part of speech of the word.
 *
 * The natural key is the morpheme and part of speech.
 */
@Entity({
  comment: "How many words split on a morpheme, per part of speech",
  name: "morpheme_speech_parts",
})
@Unique("morpheme_speech_parts_morpheme_part", ["morphemeId", "partOfSpeech"])
export class MorphemePartOfSpeech extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "morpheme_id" })
  @ManyToOne(() => Morpheme, { nullable: false, onDelete: "CASCADE" })
  morpheme?: Relation<Morpheme>;

  @Column("uuid", { comment: "The morpheme the words split on" })
  morphemeId!: string;

  @Column("text", { comment: "The part of speech of the words counted" })
  partOfSpeech!: string;

  @Column("bigint", {
    comment: "How many splits of words of the part of speech name it",
    default: 0,
    transformer: COUNT_TRANSFORMER,
  })
  wordCount!: number;
}
