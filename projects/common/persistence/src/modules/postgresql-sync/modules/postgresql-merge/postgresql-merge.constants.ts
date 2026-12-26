import { z } from "zod";

import type { PostgresMergeClient } from "./postgresql-merge.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Rows read from the source and upserted per page. */
export const POSTGRES_MERGE_PAGE_ROWS = 2000;

/** The rows a cursor fetch returns: JSON text, and the level of a self-referencing row. */
export const POSTGRES_MERGE_FETCH_SCHEMA = z.array(
  z.object({ level: z.number().nullish(), row: z.string() }),
);

/** The `pg` client under a query runner. */
export const POSTGRES_MERGE_CLIENT_SCHEMA = z.custom<PostgresMergeClient>(
  (value) => typeof value === "object" && value !== null && "query" in value,
);

/** Whatever rows a statement returns, which the caller then parses. */
export const POSTGRES_MERGE_ROWS_SCHEMA = z.array(z.unknown());

/**
 * A merge that did not happen: a table that cannot be merged, or a database
 * that refused it. Nothing was written. Its message never carries a password.
 */
export class PostgresMergeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresMergeError.name;
  }
}

/** Message: the database refused the merge, and rolled it back. */
export const mergeFailedMessage = (detail: string): string =>
  `Merge failed, and nothing was changed: ${detail}`;
