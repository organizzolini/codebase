import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Affix } from "../affixes/affixes.entities";
import { Sense } from "../lexicon/lexicon.entities";
import { MorphemizationPart } from "../morphemization/morphemization.entities";

import type { Relation } from "typeorm";

/**
 * One distinct sense of an affix, discovered from the words that bear it.
 *
 * The natural key is the affix, held in the morpheme column, and position, so a rerun updates a sense in place. The definition stays null until a model induces it.
 */
@Entity({
  comment: "One induced sense of a morpheme, with its induced definition",
  name: "morpheme_senses",
})
@Index("morpheme_senses_id_morpheme", ["id", "morphemeId"], { unique: true })
@Unique("morpheme_senses_morpheme_position", ["morphemeId", "position"])
export class MorphemeSense extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "morpheme_id" })
  @ManyToOne(() => Affix, { nullable: false, onDelete: "CASCADE" })
  affix?: Relation<Affix>;

  @Column("text", {
    comment: "The induced definition of the sense, null until it is induced",
    nullable: true,
  })
  definition?: null | string;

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

  @Column("uuid", { comment: "The affix this is a sense of" })
  morphemeId!: string;

  @Column("smallint", {
    comment: "Zero-based place of the sense among its morpheme's senses",
  })
  position!: number;
}

/**
 * The induced sense of a morpheme that one attested occurrence of it realizes.
 *
 * The natural key is the morphemization part, so an occurrence has exactly one sense and a rerun updates it in place. Composite foreign keys keep the part and the sense on the same morpheme.
 */
@Entity({
  comment: "The induced sense of a morpheme realized by one word's occurrence",
  name: "morpheme_sense_members",
})
@Unique("morpheme_sense_members_morphemization_part", ["morphemizationPartId"])
export class MorphemeSenseMember extends PostgresqlUpdatableEntity {
  @Column("uuid", {
    comment: "The morpheme both the part and the sense are of",
  })
  @Index("morpheme_sense_members_morpheme_id")
  morphemeId!: string;

  @JoinColumn([
    { name: "morphemization_part_id", referencedColumnName: "id" },
    { name: "morpheme_id", referencedColumnName: "morphemeId" },
  ])
  @ManyToOne(() => MorphemizationPart, { nullable: false, onDelete: "CASCADE" })
  morphemizationPart?: Relation<MorphemizationPart>;

  @Column("uuid", { comment: "The occurrence of the morpheme in a word" })
  morphemizationPartId!: string;

  @JoinColumn([
    { name: "sense_id", referencedColumnName: "id" },
    { name: "morpheme_id", referencedColumnName: "morphemeId" },
  ])
  @ManyToOne(() => MorphemeSense, { nullable: false, onDelete: "CASCADE" })
  sense?: Relation<MorphemeSense>;

  @Column("uuid", { comment: "The induced sense the occurrence realizes" })
  @Index("morpheme_sense_members_sense_id")
  senseId!: string;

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
