import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/bigint-number-transformer.constants";

import type { GrammaticalCombination } from "../../../grammar/modules/grammatical-combination/grammatical-combination.entity";
import type { GenerationRun } from "../generation-run/generation-run.entity";
import type { Relation } from "typeorm";

/**
 * An affirmation a run generated for one grammatical combination. A rejected
 * one stays, with the validations that rejected it: an affirmation is kept when
 * it has validations and every one is valid. `position` counts the combination's
 * affirmations across all attempts, so it never repeats within a run.
 */
@Check("affirmation_position_positive", `"position" >= 1`)
@Entity({
  comment: "An affirmation a run generated for a grammatical combination",
  name: "affirmations",
})
@Unique("affirmation_position", ["run", "grammaticalCombination", "position"])
export class Affirmation extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "grammatical_combination_id" })
  @ManyToOne("GrammaticalCombination", {
    nullable: false,
    onDelete: "RESTRICT",
  })
  grammaticalCombination!: Relation<GrammaticalCombination>;

  @Column("bigint", {
    comment:
      "The place among the combination's affirmations in the run, from 1",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  position!: number;

  @JoinColumn({ name: "run_id" })
  @ManyToOne("GenerationRun", { nullable: false, onDelete: "CASCADE" })
  run!: Relation<GenerationRun>;

  @Column("text", { comment: "The affirmation, without its trailing period" })
  text!: string;
}
