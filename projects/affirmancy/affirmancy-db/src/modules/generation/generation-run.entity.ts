import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import {
  GENERATION_RUN_KINDS,
  GENERATION_RUN_STATUSES,
} from "./generation.constants";

import type { Subject } from "../subject/subject.entity";
import type {
  GenerationRunKind,
  GenerationRunStatus,
} from "./generation.types";
import type { Relation } from "typeorm";

/**
 * One attempt to generate for a subject. A re-run is a new row, and a run that
 * fails stays, with its failure. The run is created when it starts, so
 * `created_at` is its start; it is `running` exactly until `finished_at` is set,
 * and `failure_message` is set exactly when it failed.
 */
@Check(
  "generation_run_failure_message",
  `("status" = 'failed') = ("failure_message" IS NOT NULL)`,
)
@Check(
  "generation_run_finished_at",
  `("status" = 'running') = ("finished_at" IS NULL)`,
)
@Entity({
  comment:
    "One attempt to generate affirmations or a semantic document for a subject",
  name: "generation_runs",
})
@Index(["subject"])
export class GenerationRun extends PostgresqlUpdatableEntity {
  @Column("text", {
    comment: "Why the run failed; set exactly when its status is failed",
    nullable: true,
  })
  failureMessage?: null | string;

  @Column("timestamptz", {
    comment: "When the run succeeded or failed; empty while it is running",
    nullable: true,
  })
  finishedAt?: Date | null;

  @Column({
    comment: "What the run produces: affirmations or a semantic document",
    enum: GENERATION_RUN_KINDS,
    enumName: "generation_run_kind",
    type: "enum",
  })
  kind!: GenerationRunKind;

  @Column({
    comment: "Where the run stands: running, succeeded or failed",
    default: "running",
    enum: GENERATION_RUN_STATUSES,
    enumName: "generation_run_status",
    type: "enum",
  })
  status!: GenerationRunStatus;

  @JoinColumn({ name: "subject_id" })
  @ManyToOne("Subject", { nullable: false, onDelete: "RESTRICT" })
  subject!: Relation<Subject>;
}
