import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlCreatableEntity } from "@codebase/persistence";

import { Survey } from "./survey.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * An empty cell of a reduced semantic space a semantic survey found.
 *
 * The natural key is the survey and form, the label of the cell. The cell is context for a reviewer, never an input of an assay.
 */
@Entity({
  comment: "An empty cell of a reduced semantic space a survey found",
  name: "semantic_gaps",
})
@Unique("semantic_gaps_natural_key", ["surveyId", "form"])
export class SemanticGap extends PostgresqlCreatableEntity {
  @Column("jsonb", {
    comment: "The cell's bounds on each axis, its nearest senses and its grid",
  })
  cell!: Record<string, unknown>;

  @Column("text", {
    comment: "The label of the cell: each axis with its bin out of its bins",
  })
  form!: string;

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
