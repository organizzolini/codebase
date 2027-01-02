import { Column, Entity, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { surveyKinds } from "./survey.constants";

import type { SurveyKind } from "./survey.types";

// 🧬 Entities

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
