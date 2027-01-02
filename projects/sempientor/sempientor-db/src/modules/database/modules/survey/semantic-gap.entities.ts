import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlCreatableEntity } from "@codebase/persistence";

import { Survey } from "./survey.entities";

import type { Relation } from "typeorm";

// 🧬 Entities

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
