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

/** Message: a `--filter` that is not a table and a condition. */
export const POSTGRESQL_SYNC_FILTER_MESSAGE =
  "--filter must be <table>=<condition>";

/** A `--filter` value, split on its first `=`. */
export const POSTGRESQL_SYNC_FILTER_SCHEMA = z
  .string()
  .regex(/^[^=]+=[^]*\S[^]*$/u, POSTGRESQL_SYNC_FILTER_MESSAGE)
  .transform((value) => {
    const split = value.indexOf("=");
    return {
      condition: value.slice(split + 1),
      table: value.slice(0, split),
    };
  });

/** The options, their defaults, and the message each bad one fails with. */
export const POSTGRESQL_SYNC_OPTIONS_SCHEMA = z
  .object({
    direct: z.boolean().optional(),
    dryRun: z.boolean().optional(),
    filter: z.array(POSTGRESQL_SYNC_FILTER_SCHEMA).default([]),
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
    refreshViews: z.boolean().optional(),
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
  })
  .refine(
    ({ direct, source, target }) =>
      direct !== true || (source !== "local" && target !== "local"),
    {
      error:
        "--direct copies between production and staging: neither end can be local",
      path: ["direct"],
    },
  );

/** Message: two filters on one table. */
export const repeatedFilterMessage = (table: string): string =>
  `--filter names ${table} twice: give one condition per table, joined with and`;

/** Message: a filtered replace, which would drop the rows left out. */
export const replaceFilterMessage = (tables: readonly string[]): string =>
  `--filter needs --mode merge: replace drops ${tables.join(", ")}, so it cannot copy only some rows`;

/** A `postgresql-sync` command line that cannot run. */
export class PostgresqlSyncOptionsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlSyncOptionsError.name;
  }
}
