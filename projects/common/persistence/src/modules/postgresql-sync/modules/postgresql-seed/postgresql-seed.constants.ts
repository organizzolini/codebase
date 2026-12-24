import { z } from "zod";

// 🔐 Private Constants

/** One `--limit`, as its name and value. */
const LIMIT_SCHEMA = z.string().transform((limit, context) => {
  const [, name, value = ""] = /^([a-z][\w-]*)=(.*)$/isu.exec(limit) ?? [];
  // The value reaches a shell in double quotes and SQL in single ones.
  if (name !== undefined && /^[\p{L}\p{N}_.:,+ -]+$/u.test(value)) {
    return [name, value] as const;
  }

  context.addIssue(
    name === undefined
      ? `--limit ${limit} must be <name>=<value>, the name a letter, then letters, digits, _ or -`
      : `--limit ${name} may hold only letters, digits, spaces, and _ . : , + -`,
  );
  return z.NEVER;
});

// 🔑 Public Constants

/** The `postgresql-seed` help line. */
export const POSTGRESQL_SEED_DESCRIPTION =
  "Migrate a database project's local database and load part of its production rows into it";

/** The variable naming where a project's rows come from. */
export const POSTGRESQL_SEED_SOURCE_VARIABLE = "POSTGRESQL_SEED_SOURCE";

/** Where the kubeconfig is, under the workspace, when `KUBECONFIG` is unset. */
export const POSTGRESQL_SEED_KUBECONFIG_FILE = ".kube/config";

/** A `{name}` a `--limit` fills in a filter, quoted. */
export const POSTGRESQL_SEED_PLACEHOLDER = /\{([a-z][\w-]*)\}/giu;

/** A `start` or `end` limit. */
export const POSTGRESQL_SEED_DATE_SCHEMA = z.iso.date();

/** The options, and the message each bad one fails with. */
export const POSTGRESQL_SEED_OPTIONS_SCHEMA = z.object({
  filter: z.array(z.string()).default([]),
  ingest: z.boolean().default(false),
  // A later value for a name wins.
  limit: z
    .array(LIMIT_SCHEMA)
    .default([])
    .transform((limits) => new Map(limits)),
  project: z
    .string({ error: "--project is required: name the database project" })
    .regex(
      /^[a-z][a-z0-9-]*$/u,
      "--project must be an Nx project name, such as caelundas-db",
    ),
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
