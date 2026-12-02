import { Check, Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import { BIGINT_NUMBER_TRANSFORMER } from "../../../database/bigint-number-transformer.constants";

import type { GenerationRun } from "../generation-run/generation-run.entity";
import type { Relation } from "typeorm";

/**
 * A page a run researched, as the run saw it. The extracted text is that run's
 * snapshot, so a page is not shared between runs: a later run fetches it again
 * and keeps what it found.
 */
@Check("run_source_position_positive", `"position" >= 1`)
@Entity({
  comment: "A page a run researched and the text extracted from it",
  name: "run_sources",
})
@Unique("run_source_position", ["run", "position"])
export class RunSource extends PostgresqlUpdatableEntity {
  @Column("varchar", {
    comment: "The extractor that made the text (e.g. 'readability')",
    length: 64,
  })
  extractor!: string;

  @Column("bigint", {
    comment: "The place of the source in the run, from 1",
    transformer: BIGINT_NUMBER_TRANSFORMER,
  })
  position!: number;

  @JoinColumn({ name: "run_id" })
  @ManyToOne("GenerationRun", { nullable: false, onDelete: "CASCADE" })
  run!: Relation<GenerationRun>;

  @Column("text", { comment: "The text extracted from the page" })
  text!: string;

  @Column("text", { comment: "The page title" })
  title!: string;

  @Column("text", { comment: "The address the page was fetched from" })
  url!: string;
}
