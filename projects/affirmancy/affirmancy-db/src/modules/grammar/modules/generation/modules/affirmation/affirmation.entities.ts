import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  Unique,
} from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../../../database/modules/number-transformer/bigint-number-transformer.constants";
import { SUBJECT_TYPES } from "../../../../../subject/subject.constants";

import type { SubjectType } from "../../../../../subject/modules/subject/subject-type.types";
import type { Grammar } from "../../../grammar/grammar.entities";
import type { Relation } from "typeorm";

/**
 * An affirmation that passed validation, for one grammar of a subject. The
 * subject is a type (the `affirmation_subject_type` enum, built from
 * `SUBJECT_TYPES`) and an id with no foreign key, which `GenerationService`
 * checks. `thread_id` names the run's LangGraph checkpoint thread.
 */
@Check("affirmation_rank_positive", `"rank" >= 1`)
@Entity({
  comment: "An affirmation that passed validation for a subject and a grammar",
  name: "affirmations",
})
@Index(["subjectType", "subjectId"])
@Unique("affirmation_rank", ["threadId", "grammar", "rank"])
export class Affirmation extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "grammar_id" })
  @ManyToOne("Grammar", {
    nullable: false,
    onDelete: "RESTRICT",
  })
  grammar!: Relation<Grammar>;

  @Column("bigint", {
    comment: "The rank among the grammar's affirmations in the run, from 1",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  rank!: number;

  @Column("uuid", {
    comment: "The id of the subject, a row of the table its type names",
    name: "subject_id",
  })
  subjectId!: string;

  @Column("enum", {
    comment: "The type of the subject, which names its table (e.g. 'weekday')",
    enum: SUBJECT_TYPES,
    enumName: "affirmation_subject_type",
    name: "subject_type",
  })
  subjectType!: SubjectType;

  @Column("text", { comment: "The affirmation, without its trailing period" })
  text!: string;

  @Column("uuid", {
    comment: "The LangGraph thread of the run that wrote it; not a foreign key",
    name: "thread_id",
  })
  threadId!: string;
}
