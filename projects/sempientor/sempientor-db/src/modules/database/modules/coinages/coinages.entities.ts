import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Candidate } from "../surveys/surveys.entities";

import type { Relation } from "typeorm";

/**
 * A candidate a person approved, with the definition they wrote for it.
 *
 * The natural key is the candidate, so a candidate is recorded as a coinage once. The definition is never blank, and a candidate with a coinage cannot be deleted.
 */
@Check("coinages_definition_not_blank", `"definition" ~ '[^[:space:]]'`)
@Entity({
  comment: "An approved candidate with its written definition",
  name: "coinages",
})
@Unique("coinages_candidate", ["candidateId"])
export class Coinage extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "candidate_id" })
  @ManyToOne(() => Candidate, { nullable: false, onDelete: "RESTRICT" })
  candidate?: Relation<Candidate>;

  @Column("uuid", { comment: "The candidate that was approved" })
  candidateId!: string;

  @Column("text", { comment: "The written definition of the coinage" })
  definition!: string;
}
