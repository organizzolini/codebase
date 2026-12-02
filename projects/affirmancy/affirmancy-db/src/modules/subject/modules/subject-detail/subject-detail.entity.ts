import { JoinColumn, OneToOne } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import type { Subject } from "../subject/subject.entity";
import type { Relation } from "typeorm";

/**
 * The base of every category's own table: one row per subject of that
 * category, holding its typed columns. It does not repeat the subject's name,
 * order or symbolic columns.
 */
export abstract class SubjectDetail extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "subject_id" })
  @OneToOne("Subject", { nullable: false, onDelete: "CASCADE" })
  subject!: Relation<Subject>;
}
