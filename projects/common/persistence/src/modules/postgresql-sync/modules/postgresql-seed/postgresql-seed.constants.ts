import { z } from "zod";

// 🔐 Private Constants

const DATE_SCHEMA = (option: string): z.ZodOptional<z.ZodISODate> =>
  z.iso.date(`${option} must be a date, as YYYY-MM-DD`).optional();

// 🔑 Public Constants

/** The `postgresql-seed` help line. */
export const POSTGRESQL_SEED_DESCRIPTION =
  "Migrate a database project's local database and load part of its production rows into it";

/** The variable naming where a project's rows come from. */
export const POSTGRESQL_SEED_SOURCE_VARIABLE = "POSTGRESQL_SEED_SOURCE";

/** Where the kubeconfig is, under the workspace, when `KUBECONFIG` is unset. */
export const POSTGRESQL_SEED_KUBECONFIG_FILE = ".kube/config";

/** The options, and the message each bad one fails with. */
export const POSTGRESQL_SEED_OPTIONS_SCHEMA = z.object({
  end: DATE_SCHEMA("--end"),
  filter: z.array(z.string()).default([]),
  ingest: z.boolean().default(false),
  maximum: z
    .string()
    .regex(/^\d+$/u, "--maximum must be a whole number")
    .optional(),
  project: z
    .string({ error: "--project is required: name the database project" })
    .regex(
      /^[a-z][a-z0-9-]*$/u,
      "--project must be an Nx project name, such as caelundas-db",
    ),
  start: DATE_SCHEMA("--start"),
  table: z.array(z.string()).default([]),
});

/** `POSTGRESQL_SEED_SOURCE`: production, or unset for nothing to load. */
export const POSTGRESQL_SEED_SOURCE_SCHEMA = z
  .literal(["production", ""], {
    error: `${POSTGRESQL_SEED_SOURCE_VARIABLE} must be production or unset`,
  })
  .optional()
  .transform((value) => (value === "production" ? value : undefined));

/** Message: the sync cannot reach the cluster. */
export const missingKubeconfigMessage = (file: string): string =>
  `No kubeconfig at ${file}: set CLUSTER_READER_KUBECONFIG, then write it with pnpm exec nx run installation:start:kubeconfig`;

/** Message: a project with nothing to load was migrated. */
export const nothingToLoadMessage = (project: string): string =>
  `⏭️ Skipped loading: ${project} has no production database: migrated, nothing to load`;

/** A seed that cannot run, or a step of it that failed. */
export class PostgresqlSeedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlSeedError.name;
  }
}
