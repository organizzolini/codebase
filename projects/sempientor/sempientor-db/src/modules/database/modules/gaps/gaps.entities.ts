import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlCreatableEntity } from "@codebase/persistence";

import { Word } from "../lexicon/lexicon.entities";
import { Survey } from "../surveys/surveys.entities";

import type { Relation } from "typeorm";

/**
 * A pronounceable sound sequence a phonotactic survey found, spelled in IPA.
 *
 * The natural key is the survey and form. A rerun rewrites the word and score of a row that changed and removes the rows it no longer writes, so a survey's rows are its latest run's. The word is set when a word already has the sound.
 */
@Entity({
  comment: "A sound sequence a phonotactic survey found, spelled in IPA",
  name: "phonotactic_gaps",
})
@Unique("phonotactic_gaps_survey_form", ["surveyId", "form"])
export class PhonotacticGap extends PostgresqlCreatableEntity {
  @Column("text", { comment: "The sound sequence, in IPA" })
  form!: string;

  @Column("double precision", {
    comment: "How likely the sound sequence is under the learned biphones",
  })
  score!: number;

  @JoinColumn({ name: "survey_id" })
  @ManyToOne(() => Survey, { nullable: false, onDelete: "CASCADE" })
  survey?: Relation<Survey>;

  @Column("uuid", { comment: "The survey that found the gap" })
  surveyId!: string;

  @JoinColumn({ name: "word_id" })
  @ManyToOne(() => Word, { nullable: true, onDelete: "SET NULL" })
  word?: Relation<Word>;

  @Column("uuid", {
    comment: "A word that already has the sound, null if none does",
    nullable: true,
  })
  @Index("phonotactic_gaps_word_id")
  wordId?: null | string;
}

/**
 * An empty cell of a reduced semantic space a semantic survey found.
 *
 * The cell is context for a reviewer, never an input of an assay.
 */
@Entity({
  comment: "An empty cell of a reduced semantic space a survey found",
  name: "semantic_gaps",
})
export class SemanticGap extends PostgresqlCreatableEntity {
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

  @JoinColumn({ name: "survey_id" })
  @ManyToOne(() => Survey, { nullable: false, onDelete: "CASCADE" })
  survey?: Relation<Survey>;

  @Column("uuid", { comment: "The survey that found the gap" })
  @Index("semantic_gaps_survey_id")
  surveyId!: string;
}
