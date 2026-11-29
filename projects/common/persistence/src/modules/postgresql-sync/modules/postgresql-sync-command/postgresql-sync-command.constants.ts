// ♟️ Constants

import { z } from "zod";

import { PROJECT_NAME_PATTERN } from "../../../postgresql/postgresql.constants";
import { POSTGRES_CLUSTER_ENVIRONMENTS } from "../postgresql-port-forward/postgresql-port-forward.constants";

/** What `--mode` can be: merge by default, which deletes nothing. */
export const POSTGRESQL_SYNC_MODES = ["merge", "replace"] as const;

/**
 * Options `postgresql-push` and `postgresql-pull` receive, with each
 * default and each message a bad one fails with.
 */
export const POSTGRESQL_SYNC_OPTIONS_SCHEMA = z.object({
  dryRun: z.boolean().optional(),
  environment: z
    .enum(POSTGRES_CLUSTER_ENVIRONMENTS, {
      error: "--environment must be production or staging",
    })
    .default("production"),
  mode: z
    .enum(POSTGRESQL_SYNC_MODES, { error: "--mode must be merge or replace" })
    .default("merge"),
  project: z
    .string({
      error:
        "--project is required: name the project whose database to sync, e.g. --project caelundas",
    })
    .regex(
      PROJECT_NAME_PATTERN,
      "--project must be lowercase letters, digits, and underscores, starting with a letter",
    ),
  table: z.array(z.string()).optional(),
});

/** An `postgresql-push` or `postgresql-pull` command line that cannot run. */
export class PostgresqlSyncOptionsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlSyncOptionsError.name;
  }
}
