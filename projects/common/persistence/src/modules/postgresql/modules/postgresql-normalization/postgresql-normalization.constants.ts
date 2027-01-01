import path from "node:path";

import { z } from "zod";

import { PROJECT_NAME_PATTERN } from "../../postgresql.constants";

import type { PostgresNormalizationScope } from "./postgresql-normalization.types";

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

/** A scope of nothing. */
export const POSTGRES_NORMALIZATION_EMPTY_SCOPE: PostgresNormalizationScope = {
  candidates: [],
  catalog: { skipped: [], tables: [] },
  skipped: [],
};

/** The highest chance of luck that still confirms a finding. */
export const POSTGRES_NORMALIZATION_MAXIMUM_LUCK = 0.001;

/** How often a run says how far it is. */
export const POSTGRES_NORMALIZATION_PROGRESS_MILLISECONDS = 10_000;

/** What a query returns, each row checked by its reader. */
export const POSTGRES_NORMALIZATION_ROWS_SCHEMA = z.array(z.unknown());

/** The options, and the message each bad one fails with. */
export const POSTGRESQL_NORMALIZATION_OPTIONS_SCHEMA = z
  .object({
    check: z.boolean().default(false),
    environment: z
      .enum(
        ["production", "staging"],
        "--environment must be production or staging",
      )
      .exactOptional(),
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
    outputComparison: z.string().exactOptional(),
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
    write: z.boolean().default(false),
  })
  .refine(
    ({ project, sourceUri }) =>
      (project === undefined) !== (sourceUri === undefined),
    "pass one of --source-uri, for a running database, and --project, for a project's migrations",
  )
  .refine(
    ({ environment, extension, project, seedCommand }) =>
      project !== undefined ||
      (environment === undefined &&
        extension.length === 0 &&
        seedCommand === undefined),
    "--environment, --extension and --seed-command need --project: they add to what it reads",
  )
  .refine(
    ({ environment, seedCommand }) =>
      environment === undefined || seedCommand === undefined,
    "pass one of --environment, for a deployed project's rows, and --seed-command, for rows of its own",
  )
  .refine(
    ({ environment, examples, project, seedCommand }) =>
      !examples ||
      project === undefined ||
      environment !== undefined ||
      seedCommand !== undefined,
    "--examples shows rows, and --project has none without --environment or --seed-command",
  )
  .refine(
    ({ examples, schemaOnly }) => !(examples && schemaOnly),
    "--examples shows rows, and --schema-only reads none: pass one of them",
  )
  .refine(
    ({ check, write }) => !(check && write),
    "pass one of --check, which changes no recorded file, and --write, which records",
  )
  .refine(
    ({ check, outputJson, write }) =>
      !(check || write) || outputJson !== undefined,
    "--check and --write need --output-json, the recorded report",
  )
  .refine(
    ({ check, table, write }) => !(check || write) || table === undefined,
    "--table leaves tables out, and the report that --check and --write keep covers them all",
  )
  .refine(
    ({ check, outputComparison }) => check || outputComparison === undefined,
    "--output-comparison needs --check, which finds what is new and gone",
  )
  .refine(
    ({ outputComparison, outputJson, outputMarkdown }) =>
      outputComparison === undefined ||
      [outputJson, outputMarkdown].every(
        (file) =>
          file === undefined ||
          path.resolve(file) !== path.resolve(outputComparison),
      ),
    "--check changes no recorded file, so --output-comparison needs a file of its own",
  );

/** Options that cannot be used, or that name what the database lacks. */
export class PostgresqlNormalizationOptionsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = PostgresqlNormalizationOptionsError.name;
  }
}
