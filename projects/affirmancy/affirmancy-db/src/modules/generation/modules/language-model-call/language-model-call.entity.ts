import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/bigint-number-transformer.constants";
import { NUMERIC_NUMBER_TRANSFORMER } from "../../../database/numeric-number-transformer.constants";
import {
  LANGUAGE_MODEL_CALL_STAGES,
  LANGUAGE_MODEL_CALL_TIERS,
} from "../../generation.constants";

import type {
  LanguageModelCallStage,
  LanguageModelCallTier,
} from "../../generation.types";
import type { GenerationRun } from "../generation-run/generation-run.entity";
import type { Model } from "../model/model.entity";
import type { Relation } from "typeorm";

/** One call to a model, with its sampling and what it cost. The calls of a run sort by `id`. */
@Check("language_model_call_input_tokens_not_negative", `"input_tokens" >= 0`)
@Check("language_model_call_output_tokens_not_negative", `"output_tokens" >= 0`)
@Check("language_model_call_temperature_range", `"temperature" BETWEEN 0 AND 2`)
@Check("language_model_call_total_tokens_not_negative", `"total_tokens" >= 0`)
@Entity({
  comment: "One call to a language model and the tokens it used",
  name: "language_model_calls",
})
@Index(["run"])
export class LanguageModelCall extends PostgresqlUpdatableEntity {
  @Column("bigint", {
    comment: "Tokens in the prompt",
    name: "input_tokens",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  inputTokens!: number;

  @JoinColumn({ name: "model_id" })
  @ManyToOne("Model", { nullable: false, onDelete: "RESTRICT" })
  model!: Relation<Model>;

  @Column("bigint", {
    comment: "Tokens in the answer",
    name: "output_tokens",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  outputTokens!: number;

  @JoinColumn({ name: "run_id" })
  @ManyToOne("GenerationRun", { nullable: false, onDelete: "CASCADE" })
  run!: Relation<GenerationRun>;

  @Column({
    comment: "The pipeline step that made the call",
    enum: LANGUAGE_MODEL_CALL_STAGES,
    enumName: "language_model_call_stage",
    type: "enum",
  })
  stage!: LanguageModelCallStage;

  @Column("numeric", {
    comment: "The sampling temperature of the call",
    precision: 3,
    scale: 2,
    transformer: NUMERIC_NUMBER_TRANSFORMER,
  })
  temperature!: number;

  @Column({
    comment: "How freely the model was sampled, from validator to creative",
    enum: LANGUAGE_MODEL_CALL_TIERS,
    enumName: "language_model_call_tier",
    type: "enum",
  })
  tier!: LanguageModelCallTier;

  @Column("bigint", {
    comment: "Tokens in the prompt and the answer together",
    name: "total_tokens",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  totalTokens!: number;
}
