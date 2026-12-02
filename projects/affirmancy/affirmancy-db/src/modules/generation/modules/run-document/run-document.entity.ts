import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { RUN_DOCUMENT_KINDS } from "../../generation.constants";

import type { RunDocumentKind } from "../../generation.types";
import type { GenerationRun } from "../generation-run/generation-run.entity";
import type { Relation } from "typeorm";

/** A document a run wrote; a run stores at most one of each kind. */
@Entity({
  comment:
    "A document a run wrote: a reference or semantic document, or an analysis",
  name: "run_documents",
})
@Unique("run_document_kind", ["run", "kind"])
export class RunDocument extends PostgresqlUpdatableEntity {
  @Column({
    comment:
      "What the document is: a reference or semantic document, or an analysis",
    enum: RUN_DOCUMENT_KINDS,
    enumName: "run_document_kind",
    type: "enum",
  })
  kind!: RunDocumentKind;

  @JoinColumn({ name: "run_id" })
  @ManyToOne("GenerationRun", { nullable: false, onDelete: "CASCADE" })
  run!: Relation<GenerationRun>;

  @Column("text", { comment: "The document, in Markdown" })
  text!: string;
}
