import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlCreatableEntity } from "@codebase/persistence";

import { Candidate } from "../surveys/surveys.entities";

import type { Relation } from "typeorm";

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
