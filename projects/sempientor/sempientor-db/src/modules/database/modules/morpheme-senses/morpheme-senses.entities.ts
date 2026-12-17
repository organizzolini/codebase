import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Sense } from "../lexicon/lexicon.entities";
import { Morpheme, WordMorpheme } from "../morphemes/morphemes.entities";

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

/**
 * The induced sense of a morpheme that one word split on it realizes.
 *
 * The natural key is the word morpheme, so a rerun updates it in place.
 */
@Entity({
  comment: "The induced sense of a morpheme realized by one split word",
  name: "morpheme_sense_members",
})
@Unique("morpheme_sense_members_word_morpheme", ["wordMorphemeId"])
export class MorphemeSenseMember extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "sense_id" })
  @ManyToOne(() => MorphemeSense, { nullable: false, onDelete: "CASCADE" })
  sense?: Relation<MorphemeSense>;

  @Column("uuid", { comment: "The induced sense the word morpheme realizes" })
  @Index("morpheme_sense_members_sense_id")
  senseId!: string;

  @JoinColumn({ name: "word_morpheme_id" })
  @ManyToOne(() => WordMorpheme, { nullable: false, onDelete: "CASCADE" })
  wordMorpheme?: Relation<WordMorpheme>;

  @Column("uuid", { comment: "The word's morpheme split that realizes it" })
  wordMorphemeId!: string;

  @JoinColumn({ name: "word_sense_id" })
  @ManyToOne(() => Sense, { nullable: true, onDelete: "SET NULL" })
  wordSense?: Relation<Sense>;

  @Column("uuid", {
    comment: "The word sense that placed it here, null if unrecorded",
    nullable: true,
  })
  @Index("morpheme_sense_members_word_sense_id")
  wordSenseId?: null | string;
}
