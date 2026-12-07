import { z } from "zod";

import { PROJECT_NAME_PATTERN } from "../postgresql/postgresql.constants";

import type { PostgresqlTransferEndpoint } from "./modules/postgresql-transfer/postgresql-transfer.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The `postgresql-sync` help line. */
export const POSTGRESQL_SYNC_DESCRIPTION =
  "Sync a project's tables from one of its databases to another, local or in the cluster, by merge or replace";

/** The databases a sync can read from or write to. */
export const POSTGRESQL_SYNC_ENDPOINTS = [
  "local",
  "production",
  "staging",
] as const satisfies readonly PostgresqlTransferEndpoint[];

/** What `--mode` can be: merge by default, which deletes nothing. */
export const POSTGRESQL_SYNC_MODES = ["merge", "replace"] as const;

/** Message: why `option` is not an endpoint, or was left out. */
export const endpointMessage = (option: string) => {
  return ({ input }: { readonly input?: unknown }): string =>
    input === undefined
      ? `${option} is required: local, production, or staging`
      : `${option} must be local, production, or staging`;
};

/** The options, their defaults, and the message each bad one fails with. */
export const POSTGRESQL_SYNC_OPTIONS_SCHEMA = z
  .object({
    dryRun: z.boolean().optional(),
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
    source: z.enum(POSTGRESQL_SYNC_ENDPOINTS, {
      error: endpointMessage("--source"),
    }),
    table: z.array(z.string()).optional(),
    target: z.enum(POSTGRESQL_SYNC_ENDPOINTS, {
      error: endpointMessage("--target"),
    }),
  })
  .refine(({ source, target }) => source !== target, {
    error: "--source and --target must differ",
    path: ["target"],
  });

/** A `postgresql-sync` command line that cannot run. */
export class PostgresqlSyncOptionsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlSyncOptionsError.name;
  }
}
