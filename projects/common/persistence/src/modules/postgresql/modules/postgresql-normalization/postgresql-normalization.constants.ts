import { z } from "zod";

import { PROJECT_NAME_PATTERN } from "../../postgresql.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** How long one query may take. */
export const POSTGRES_NORMALIZATION_STATEMENT_MILLISECONDS = 60_000;

/** How long the tests of one table may take together. */
export const POSTGRES_NORMALIZATION_TABLE_MILLISECONDS = 120_000;

/** Opens a transaction that cannot write and sees one moment. */
export const POSTGRES_NORMALIZATION_BEGIN_SQL: readonly string[] = [
  "BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY",
  `SET LOCAL statement_timeout = '${POSTGRES_NORMALIZATION_STATEMENT_MILLISECONDS / 1000}s'`,
  // So a migration at work costs its own table only, and not a minute each.
  "SET LOCAL lock_timeout = '5s'",
  // A run may keep one of a server's processors busy, and never more.
  "SET LOCAL max_parallel_workers_per_gather = 0",
];

/** The highest chance of luck that still confirms a finding. */
export const POSTGRES_NORMALIZATION_MAXIMUM_LUCK = 0.001;

/** How often a run says how far it is. */
export const POSTGRES_NORMALIZATION_PROGRESS_MILLISECONDS = 10_000;

/** What a query returns, each row checked by its reader. */
export const POSTGRES_NORMALIZATION_ROWS_SCHEMA = z.array(z.unknown());

/** The options, and the message each bad one fails with. */
export const POSTGRESQL_NORMALIZATION_OPTIONS_SCHEMA = z
  .object({
    examples: z.boolean().default(false),
    extension: z.array(z.string()).default([]),
    maximumRows: z.coerce
      .number("--maximum-rows must be a whole number of at least 1")
      .int("--maximum-rows must be a whole number of at least 1")
      .min(1, "--maximum-rows must be a whole number of at least 1")
      .default(1_000_000),
    minimumSupport: z.coerce
      .number("--minimum-support must be a number of at least 1")
      .min(1, "--minimum-support must be a number of at least 1")
      .default(2),
    outputJson: z.string().exactOptional(),
    outputMarkdown: z.string().exactOptional(),
    project: z
      .string()
      .regex(
        PROJECT_NAME_PATTERN,
        "--project must be the name of a project's database, such as lexico",
      )
      .exactOptional(),
    schema: z
      .array(
        z.string().refine((schema) => !schema.includes("."), {
          error: ({ input }) =>
            `--schema cannot be ${String(input)}: a dot parts a schema from its table, so a schema with one in its name cannot be read`,
        }),
      )
      .exactOptional(),
    schemaOnly: z.boolean().default(false),
    seedCommand: z.string().exactOptional(),
    sourceUri: z.string().exactOptional(),
    table: z.array(z.string()).exactOptional(),
  })
  .refine(
    ({ project, sourceUri }) =>
      (project === undefined) !== (sourceUri === undefined),
    "pass one of --source-uri, for a running database, and --project, for a project's migrations",
  )
  .refine(
    ({ extension, project, seedCommand }) =>
      project !== undefined ||
      (extension.length === 0 && seedCommand === undefined),
    "--extension and --seed-command need --project: they fill its container",
  )
  .refine(
    ({ examples, project, seedCommand }) =>
      !(examples && project !== undefined && seedCommand === undefined),
    "--examples shows rows, and --project has none without --seed-command",
  )
  .refine(
    ({ examples, schemaOnly }) => !(examples && schemaOnly),
    "--examples shows rows, and --schema-only reads none: pass one of them",
  );

/** Options that cannot be used, or that name what the database lacks. */
export class PostgresqlNormalizationOptionsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlNormalizationOptionsError.name;
  }
}
