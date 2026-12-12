import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Unique,
} from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Word } from "../lexicon/lexicon.entities";
import { MorphemeSense } from "../morpheme-senses/morpheme-senses.entities";
import { MorphemeForm } from "../morphemes/morphemes.entities";
import { reviewDecisionKinds } from "../review-decisions/review-decisions.entities";
import { assayVerdicts, Survey } from "../surveys/surveys.entities";

import type { ReviewDecisionKind } from "../review-decisions/review-decisions.entities";
import type { AssayVerdict } from "../surveys/surveys.entities";
import type { Relation } from "typeorm";

/**
 * One reading of a form: the parts and senses it was composed from.
 *
 * The natural key is the survey, form and parts key, the ordered `morpheme_id:sense_id` list joined by `|`. Flags filter and never delete. It takes the name `coinages` once the old table is dropped.
 */
@Check("coinage_readings_score_unit_interval", `"score" BETWEEN 0 AND 1`)
@Check(
  "coinage_readings_productivity_unit_interval",
  `"productivity" BETWEEN 0 AND 1`,
)
@Check(
  "coinage_readings_typicality_unit_interval",
  `"typicality" BETWEEN 0 AND 1`,
)
@Check(
  "coinage_readings_familiarity_unit_interval",
  `"familiarity" BETWEEN 0 AND 1`,
)
@Check(
  "coinage_readings_judge_rating_unit_interval",
  `"judge_rating" BETWEEN 0 AND 1`,
)
@Entity({
  comment: "One reading of a composed form, with its parts, score and flags",
  name: "coinage_readings",
})
@Index("coinage_readings_survey_score", ["surveyId", "score"])
@Unique("coinage_readings_survey_form_parts_key", [
  "surveyId",
  "form",
  "partsKey",
])
export class CoinageReading extends PostgresqlUpdatableEntity {
  @Column("boolean", {
    comment: "Whether the form breaks English spelling",
    default: false,
  })
  breaksSpelling!: boolean;

  @Column("text", {
    comment: "The composed definition, null until it is written",
    nullable: true,
  })
  definition?: null | string;

  @Column("double precision", {
    comment: "How familiar the base word is, from zero to one",
    default: 0,
  })
  familiarity!: number;

  @Column("text", { comment: "The composed spelling of the coinage" })
  form!: string;

  @Column({
    comment: "The composed gloss's embedding, null until embedded",
    length: 4096,
    nullable: true,
    select: false,
    type: "halfvec",
  })
  glossEmbedding?: null | number[];

  @Column("text", {
    comment: "The model that embedded the gloss, null if none",
    nullable: true,
  })
  glossEmbeddingModel?: null | string;

  @Column("double precision", {
    comment: "The judge's rating of how clearly it reads, 0.5 when unjudged",
    default: 0.5,
  })
  judgeRating!: number;

  @Column({
    comment: "The judge's short label of the meaning, null until judged",
    enum: assayVerdicts,
    enumName: "assay_verdict",
    nullable: true,
    type: "enum",
  })
  meaningVerdict?: AssayVerdict | null;

  @JoinColumn({ name: "nearest_word_id" })
  @ManyToOne(() => Word, { nullable: true, onDelete: "SET NULL" })
  nearestWord?: Relation<Word>;

  @Column("uuid", {
    comment: "The word whose meaning sits closest, null until compared",
    nullable: true,
  })
  @Index("coinage_readings_nearest_word_id")
  nearestWordId?: null | string;

  @Column("double precision", {
    comment: "Cosine similarity to the nearest word, or null",
    nullable: true,
  })
  nearestWordSimilarity?: null | number;

  @Column("boolean", {
    comment: "Whether the form is a word, but no sense is near the meaning",
    default: false,
  })
  newSense!: boolean;

  @Column("boolean", {
    comment: "Whether the base word's part of speech is selected",
    default: false,
  })
  partOfSpeechMatches!: boolean;

  @Column("text", {
    comment: "The ordered morpheme_id:sense_id list joined by a pipe",
  })
  partsKey!: string;

  @Column("double precision", {
    comment: "How often the affix makes a word of the base's part of speech",
    default: 0,
  })
  productivity!: number;

  @Column({
    comment: "What a person decided about the reading, null while pending",
    enum: reviewDecisionKinds,
    enumName: "review_decision",
    nullable: true,
    type: "enum",
  })
  reviewDecision?: null | ReviewDecisionKind;

  @Column("double precision", {
    comment: "The weighted sum of the components, from zero to one",
    default: 0,
  })
  score!: number;

  @JoinColumn({ name: "survey_id" })
  @ManyToOne(() => Survey, { nullable: false, onDelete: "CASCADE" })
  survey?: Relation<Survey>;

  @Column("uuid", { comment: "The survey that composed the reading" })
  surveyId!: string;

  @Column("double precision", {
    comment: "The chosen sense's share of its morpheme's members",
    default: 0,
  })
  typicality!: number;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, { nullable: true, onDelete: "SET NULL" })
  word?: Relation<Word>;

  @Column("uuid", {
    comment: "The word already spelled this way, null if none is",
    nullable: true,
  })
  @Index("coinage_readings_word_id")
  wordId?: null | string;
}

/**
 * One morpheme of a reading, with the sense applied, at its place in word order.
 *
 * The natural key is the reading and position. Deleting a sense clears the choice and keeps the part.
 */
@Entity({
  comment: "One morpheme of a coinage reading and the sense applied",
  name: "coinage_reading_parts",
})
@Unique("coinage_reading_parts_coinage_position", ["coinageId", "position"])
export class CoinageReadingPart extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "coinage_id" })
  @ManyToOne(() => CoinageReading, { nullable: false, onDelete: "CASCADE" })
  coinage?: Relation<CoinageReading>;

  @Column("uuid", { comment: "The reading this part composes" })
  coinageId!: string;

  @JoinColumn({ name: "morpheme_id" })
  @ManyToOne(() => MorphemeForm, { nullable: false, onDelete: "RESTRICT" })
  morpheme?: Relation<MorphemeForm>;

  @Column("uuid", { comment: "The morpheme occupying this place" })
  @Index("coinage_reading_parts_morpheme_id")
  morphemeId!: string;

  @Column("smallint", {
    comment: "Zero-based place of the part in word order",
  })
  position!: number;

  @JoinColumn({ name: "sense_id" })
  @ManyToOne(() => MorphemeSense, { nullable: true, onDelete: "SET NULL" })
  sense?: Relation<MorphemeSense>;

  @Column("uuid", {
    comment: "The morpheme sense applied, null for a root or a deleted sense",
    nullable: true,
  })
  @Index("coinage_reading_parts_sense_id")
  senseId?: null | string;
}
