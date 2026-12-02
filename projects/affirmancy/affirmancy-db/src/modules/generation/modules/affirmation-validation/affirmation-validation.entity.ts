import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlCreatableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/bigint-number-transformer.constants";
import { VALIDATION_CRITERIA } from "../../generation.constants";

import type { ValidationCriterion } from "../../generation.types";
import type { Affirmation } from "../affirmation/affirmation.entity";
import type { Relation } from "typeorm";

/**
 * One verdict on an affirmation: which check, in which generation attempt, and
 * why it failed. A verdict is never changed, so the table has no update columns.
 */
@Check("affirmation_validation_attempt_positive", `"attempt" >= 1`)
@Entity({
  comment: "A validator's verdict on an affirmation",
  name: "affirmation_validations",
})
@Unique("affirmation_validation_attempt", [
  "affirmation",
  "attempt",
  "criterion",
])
export class AffirmationValidation extends PostgresqlCreatableEntity {
  @JoinColumn({ name: "affirmation_id" })
  @ManyToOne("Affirmation", { nullable: false, onDelete: "CASCADE" })
  affirmation!: Relation<Affirmation>;

  @Column("bigint", {
    comment: "The generation attempt, from 1, this verdict belongs to",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  attempt!: number;

  @Column({
    comment: "What was checked: the grammar or the fit to the subject",
    enum: VALIDATION_CRITERIA,
    enumName: "affirmation_validation_criterion",
    type: "enum",
  })
  criterion!: ValidationCriterion;

  @Column("text", {
    comment: "Why the validator rejected the affirmation, where it said",
    nullable: true,
  })
  reason?: null | string;

  @Column("boolean", { comment: "Whether the affirmation passed the check" })
  valid!: boolean;
}
