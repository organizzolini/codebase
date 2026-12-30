import type { GraphRunsService } from "@codebase/inference";
import type { EntityManager } from "typeorm";

// 🏷️ Types

/** What `importFile` needs to read a file into the database. */
export interface ImportFileInput<Count extends string> extends Omit<
  Parameters<GraphRunsService["runFile"]>[0],
  "commit"
> {
  /** Writes one batch of lines in its transaction, and counts what it did. */
  readonly commit: (
    lines: string[],
    manager: EntityManager,
  ) => Promise<Readonly<Record<Count, number>>>;

  /** Every count at zero, which the batches add up from. */
  readonly empty: Readonly<Record<Count, number>>;
}
