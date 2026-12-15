import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Unique,
} from "typeorm";

import {
  PostgresqlCreatableEntity,
  PostgresqlUpdatableEntity,
} from "@codebase/persistence";

import { Affix } from "../affixes/affixes.entities";
import { Word } from "../lexicon/lexicon.entities";
import { MorphemeSense } from "../morpheme-senses/morpheme-senses.entities";
import { Morpheme } from "../morphemization/morphemization.entities";

import type { Relation } from "typeorm";

/** The kind of gap a survey looks for. */
export const surveyKind = {
  morphological: "morphological",
} as const;

/** Union of survey kind values. */
export type SurveyKind = (typeof surveyKind)[keyof typeof surveyKind];

/** The survey kinds, as the enum column lists them. */
export const surveyKinds = Object.values(surveyKind);

/** A deterministic assay's finding; null on a candidate means not assayed. */
export const assayVerdict = {
  failed: "failed",
  passed: "passed",
} as const;

/** Union of assay verdict values. */
export type AssayVerdict = (typeof assayVerdict)[keyof typeof assayVerdict];

/** The assay verdicts, as the enum column lists them. */
export const assayVerdicts = Object.values(assayVerdict);

/** Where attestation found a candidate's form already used. */
export const attestationSource = {
  both: "both",
  corpus: "corpus",
  lexicon: "lexicon",
} as const;

/** Union of attestation source values. */
export type AttestationSource =
  (typeof attestationSource)[keyof typeof attestationSource];

/** The attestation sources, as the enum column lists them. */
export const attestationSources = Object.values(attestationSource);

/** A probabilistic assay, whose verdict only a model can give. */
export const modelAssay = {
  meaning: "meaning",
} as const;

/** Union of model assay values. */
export type ModelAssay = (typeof modelAssay)[keyof typeof modelAssay];

/** The model assays, as the enum column lists them. */
export const modelAssays = Object.values(modelAssay);

/**
 * One run of a survey, with the parameters it ran under.
 *
 * The natural key is the kind and parameters, so rerunning under the same parameters finds the same survey and only touches its updated time.
 */
@Entity({
  comment: "One survey of a kind, with the parameters it ran under",
  name: "surveys",
})
@Unique("surveys_kind_parameters", ["kind", "parameters"])
export class Survey extends PostgresqlUpdatableEntity {
  @Column({
    comment: "The kind of gap the survey looks for",
    enum: surveyKinds,
    enumName: "survey_kind",
    type: "enum",
  })
  kind!: SurveyKind;

  @Column("jsonb", { comment: "The parameters the survey ran under" })
  parameters!: Record<string, unknown>;
}

/**
 * One form a survey generated, whether or not a word occupies it.
 *
 * The natural key is the survey and form; a rerun adds forms and never rewrites one.
 * A deterministic assay records its verdict here, null until assayed; a failed candidate is kept.
 */
@Entity({
  comment:
    "One form a survey generated, kept whether or not a word occupies it",
  name: "candidates",
})
@Index("candidates_survey_verdicts", [
  "surveyId",
  "formVerdict",
  "attestationVerdict",
  "form",
])
@Index("candidates_survey_attestation_pending", ["surveyId", "id"], {
  where: '"attestation_verdict" IS NULL',
})
@Unique("candidates_survey_form", ["surveyId", "form"])
export class Candidate extends PostgresqlUpdatableEntity {
  @Column({
    comment: "Where attestation found the form used, null unless it failed",
    enum: attestationSources,
    enumName: "attestation_source",
    nullable: true,
    type: "enum",
  })
  attestationSource?: AttestationSource | null;

  @Column({
    comment: "Attestation assay verdict, null until assayed",
    enum: assayVerdicts,
    enumName: "assay_verdict",
    nullable: true,
    type: "enum",
  })
  attestationVerdict?: AssayVerdict | null;

  @Column("text", { comment: "The generated spelling of the candidate" })
  form!: string;

  @Column({
    comment:
      "Form blocking verdict, failed if a word occupies it, null until assayed",
    enum: assayVerdicts,
    enumName: "assay_verdict",
    nullable: true,
    type: "enum",
  })
  formVerdict?: AssayVerdict | null;

  /** The roots and affixes composing the candidate, in word order. */
  @OneToMany(() => CandidatePart, (part) => part.candidate)
  parts!: CandidatePart[];

  @JoinColumn({ name: "survey_id" })
  @ManyToOne(() => Survey, { nullable: false, onDelete: "CASCADE" })
  survey?: Relation<Survey>;

  @Column("uuid", { comment: "The survey that generated the candidate" })
  surveyId!: string;
}

/**
 * One piece of a candidate, with the sense applied, at its place in word order.
 *
 * The piece is a root morpheme or an affix, never both. The natural key is the candidate and position. Deleting a sense clears the choice and keeps the part.
 */
@Check(
  "candidate_parts_root_or_affix",
  '("root_id" IS NULL) <> ("affix_id" IS NULL)',
)
@Entity({
  comment:
    "One root or affix of a candidate and the sense applied, in word order",
  name: "candidate_parts",
})
@Unique("candidate_parts_candidate_position", ["candidateId", "position"])
export class CandidatePart extends PostgresqlUpdatableEntity {
  @JoinColumn({
    foreignKeyConstraintName: "candidate_parts_affix",
    name: "affix_id",
  })
  @ManyToOne(() => Affix, { nullable: true, onDelete: "RESTRICT" })
  affix?: Relation<Affix>;

  @Column("uuid", {
    comment: "The affix occupying this place, null for a root",
    nullable: true,
  })
  @Index("candidate_parts_affix_id")
  affixId?: null | string;

  @JoinColumn({ name: "candidate_id" })
  @ManyToOne(() => Candidate, (candidate) => candidate.parts, {
    nullable: false,
    onDelete: "CASCADE",
  })
  candidate?: Relation<Candidate>;

  @Column("uuid", { comment: "The candidate this part composes" })
  candidateId!: string;

  @Column("smallint", {
    comment: "Zero-based place of the part in word order",
  })
  position!: number;

  @JoinColumn({
    foreignKeyConstraintName: "candidate_parts_root",
    name: "root_id",
  })
  @ManyToOne(() => Morpheme, { nullable: true, onDelete: "RESTRICT" })
  root?: Relation<Morpheme>;

  @Column("uuid", {
    comment: "The root morpheme occupying this place, null for an affix",
    nullable: true,
  })
  @Index("candidate_parts_root_id")
  rootId?: null | string;

  @JoinColumn({ name: "sense_id" })
  @ManyToOne(() => MorphemeSense, { nullable: true, onDelete: "SET NULL" })
  sense?: Relation<MorphemeSense>;

  @Column("uuid", {
    comment: "The morpheme sense applied, null for a root or a deleted sense",
    nullable: true,
  })
  @Index("candidate_parts_sense_id")
  senseId?: null | string;
}

/**
 * One model's verdict on a candidate for a probabilistic assay.
 *
 * The natural key is the candidate, assay, model, version and judged input. A new model version adds a record and never rewrites one, so the history stays.
 */
@Entity({
  comment: "One model's verdict on a candidate for a probabilistic assay",
  name: "model_verdicts",
})
@Unique("model_verdicts_judgment", [
  "candidateId",
  "assay",
  "model",
  "modelVersion",
  "inputHash",
])
export class ModelVerdict extends PostgresqlCreatableEntity {
  @Column({
    comment: "The probabilistic assay the model judged",
    enum: modelAssays,
    enumName: "model_assay",
    type: "enum",
  })
  assay!: ModelAssay;

  @JoinColumn({ name: "candidate_id" })
  @ManyToOne(() => Candidate, { nullable: false, onDelete: "CASCADE" })
  candidate?: Relation<Candidate>;

  @Column("uuid", { comment: "The candidate the model judged" })
  candidateId!: string;

  @Column("text", {
    comment: "Base64url SHA-256 of the input the model was given",
  })
  inputHash!: string;

  @Column("text", { comment: "The name of the model that gave the verdict" })
  model!: string;

  @Column("text", { comment: "The version of the model that gave the verdict" })
  modelVersion!: string;

  @Column({
    comment: "The model's finding, failed if it blocks the candidate",
    enum: assayVerdicts,
    enumName: "assay_verdict",
    type: "enum",
  })
  verdict!: AssayVerdict;
}

/**
 * The record that an attested word occupies a candidate's form.
 *
 * The natural key is the candidate and word. Both are kept; the link records the occupancy.
 */
@Entity({
  comment: "An attested word occupying a candidate's form",
  name: "occupancies",
})
@Unique("occupancies_candidate_word", ["candidateId", "wordId"])
export class Occupancy extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "candidate_id" })
  @ManyToOne(() => Candidate, { nullable: false, onDelete: "CASCADE" })
  candidate?: Relation<Candidate>;

  @Column("uuid", { comment: "The candidate the word occupies" })
  candidateId!: string;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, { nullable: false, onDelete: "CASCADE" })
  word?: Relation<Word>;

  @Column("uuid", { comment: "The attested word occupying the candidate" })
  @Index("occupancies_word_id")
  wordId!: string;
}

/**
 * The empty cell of a reduced semantic space that a candidate stands for.
 *
 * The natural key is the candidate, so a rerun adds cells and never rewrites one. The cell is context for a reviewer, never an input of an assay.
 */
@Entity({
  comment: "The empty cell of a reduced semantic space a candidate stands for",
  name: "semantic_cells",
})
@Unique("semantic_cells_candidate", ["candidateId"])
export class SemanticCell extends PostgresqlCreatableEntity {
  @JoinColumn({ name: "candidate_id" })
  @ManyToOne(() => Candidate, { nullable: false, onDelete: "CASCADE" })
  candidate?: Relation<Candidate>;

  @Column("uuid", { comment: "The candidate that stands for the cell" })
  candidateId!: string;

  @Column("jsonb", {
    comment: "The cell's bounds on each axis, its nearest senses and its grid",
  })
  cell!: Record<string, unknown>;

  @Column("smallint", {
    comment: "How many cells next to this one a sense occupies",
  })
  occupiedNeighbors!: number;

  @Column("smallint", {
    comment:
      "One-based place of the cell when it was recorded; a later run can tie",
  })
  rank!: number;
}

/** What a person decided about a candidate; pending is not recorded. */
export const reviewDecisionKind = {
  approved: "approved",
  rejected: "rejected",
} as const;

/** Union of review decision values. */
export type ReviewDecisionKind =
  (typeof reviewDecisionKind)[keyof typeof reviewDecisionKind];

/** The review decisions, as the enum column lists them. */
export const reviewDecisionKinds = Object.values(reviewDecisionKind);

/**
 * A person's decision about a candidate, kept beside the machine's verdicts.
 *
 * The natural key is the candidate, so a candidate has one decision and importing a review again updates it. An approved decision may still lack its definition, and a candidate with a decision cannot be deleted.
 */
@Check(
  "review_decisions_definition_not_blank",
  `"definition" IS NULL OR "definition" ~ '[^[:space:]]'`,
)
@Entity({
  comment: "A person's decision about a candidate, beside the machine verdicts",
  name: "review_decisions",
})
@Unique("review_decisions_candidate", ["candidateId"])
export class ReviewDecision extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "candidate_id" })
  @ManyToOne(() => Candidate, { nullable: false, onDelete: "RESTRICT" })
  candidate?: Relation<Candidate>;

  @Column("uuid", { comment: "The candidate that was decided" })
  candidateId!: string;

  @Column({
    comment: "Whether the person approved or rejected the candidate",
    enum: reviewDecisionKinds,
    enumName: "review_decision",
    type: "enum",
  })
  decision!: ReviewDecisionKind;

  @Column("text", {
    comment: "The definition recorded with the decision",
    nullable: true,
  })
  definition?: null | string;
}
