import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { Candidate } from "../surveys/surveys.entities";

import type { Relation } from "typeorm";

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
    comment: "The definition the person wrote, null if none or rejected",
    nullable: true,
  })
  definition?: null | string;
}
