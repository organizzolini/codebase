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

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/bigint-number-transformer.constants";

import type { GrammaticalCombination } from "../../../grammar/modules/grammatical-combination/grammatical-combination.entity";
import type { Subject } from "../../../subject/modules/subject/subject.entity";
import type { Relation } from "typeorm";

/**
 * An affirmation that passed validation, for one grammatical combination of a
 * subject. `thread_id` names the run's LangGraph checkpoint thread, which holds
 * everything else about the run, so it has no foreign key. `position` counts
 * the combination's stored affirmations in the run, from 1.
 */
@Check("affirmation_position_positive", `"position" >= 1`)
@Entity({
  comment:
    "An affirmation that passed validation for a subject and a grammatical combination",
  name: "affirmations",
})
@Index(["subject"])
@Unique("affirmation_position", [
  "threadId",
  "grammaticalCombination",
  "position",
])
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

  @JoinColumn({ name: "subject_id" })
  @ManyToOne("Subject", { nullable: false, onDelete: "RESTRICT" })
  subject!: Relation<Subject>;

  @Column("text", { comment: "The affirmation, without its trailing period" })
  text!: string;

  @Column("uuid", {
    comment: "The LangGraph thread of the run that wrote it; not a foreign key",
    name: "thread_id",
  })
  threadId!: string;
}
