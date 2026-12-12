import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Affix, WordAffix } from "../affixes/affixes.entities";
import { Sense } from "../lexicon/lexicon.entities";
import { MorphemeForm, WordMorpheme } from "../morphemes/morphemes.entities";

import type { Relation } from "typeorm";

/**
 * One distinct sense of an affix, discovered from the words that bear it.
 *
 * The natural key is the affix and position, so a rerun updates a sense in place. The definition stays null until a model induces it.
 */
@Entity({
  comment: "One induced sense of an affix, with its induced definition",
  name: "morpheme_senses",
})
@Index("morpheme_senses_id_affix", ["id", "affixId"], { unique: true })
@Unique("morpheme_senses_affix_position", ["affixId", "position"])
export class MorphemeSense extends PostgresqlUpdatableEntity {
  @JoinColumn({
    foreignKeyConstraintName: "morpheme_senses_affix",
    name: "affix_id",
  })
  @ManyToOne(() => Affix, { nullable: false, onDelete: "CASCADE" })
  affix?: Relation<Affix>;

  @Column("uuid", { comment: "The affix this is a sense of" })
  affixId!: string;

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
  @ManyToOne(() => MorphemeForm, { nullable: true, onDelete: "CASCADE" })
  morpheme?: Relation<MorphemeForm>;

  @Column("uuid", {
    comment: "The morpheme this is a sense of, null until the affix is dropped",
    nullable: true,
  })
  @Index("morpheme_senses_morpheme_id")
  morphemeId?: null | string;

  @Column("smallint", {
    comment: "Zero-based place of the sense among its affix's senses",
  })
  position!: number;

  @Column("text", {
    array: true,
    comment: "The parts of speech most of its member words have",
    nullable: true,
  })
  selectedPartsOfSpeech?: null | string[];
}

/**
 * The induced sense of an affix that one word bearing it realizes.
 *
 * The natural key is the word affix, so a rerun updates it in place. Composite foreign keys keep the word affix and the sense on one affix.
 */
@Entity({
  comment: "The induced sense of an affix realized by one word bearing it",
  name: "morpheme_sense_members",
})
@Unique("morpheme_sense_members_word_affix", ["wordAffixId"])
export class MorphemeSenseMember extends PostgresqlUpdatableEntity {
  @Column("uuid", {
    comment: "The affix of the sense, shared with the word affix",
  })
  @Index("morpheme_sense_members_affix_id")
  affixId!: string;

  @JoinColumn([
    {
      foreignKeyConstraintName: "morpheme_sense_members_sense",
      name: "sense_id",
      referencedColumnName: "id",
    },
    { name: "affix_id", referencedColumnName: "affixId" },
  ])
  @ManyToOne(() => MorphemeSense, { nullable: false, onDelete: "CASCADE" })
  sense?: Relation<MorphemeSense>;

  @Column("uuid", { comment: "The induced sense the word affix realizes" })
  @Index("morpheme_sense_members_sense_id")
  senseId!: string;

  @JoinColumn([
    {
      foreignKeyConstraintName: "morpheme_sense_members_affix_word",
      name: "word_affix_id",
      referencedColumnName: "id",
    },
    { name: "affix_id", referencedColumnName: "affixId" },
  ])
  @ManyToOne(() => WordAffix, { nullable: false, onDelete: "CASCADE" })
  wordAffix?: Relation<WordAffix>;

  @Column("uuid", { comment: "The word bearing the affix, with its stem" })
  wordAffixId!: string;

  @JoinColumn({ name: "word_morpheme_id" })
  @ManyToOne(() => WordMorpheme, { nullable: true, onDelete: "CASCADE" })
  wordMorpheme?: Relation<WordMorpheme>;

  @Column("uuid", {
    comment: "The word's morpheme split, null until it is moved",
    nullable: true,
  })
  @Index("morpheme_sense_members_word_morpheme_id")
  wordMorphemeId?: null | string;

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
