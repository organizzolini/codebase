import { z } from "zod";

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

/** An error standing for several, one per address of a host. */
export const POSTGRES_NORMALIZATION_ERRORS_SCHEMA = z.object({
  errors: z.array(z.unknown()),
});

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
    schema: z
      .array(
        z.string().refine((schema) => !schema.includes("."), {
          error: ({ input }) =>
            `--schema cannot be ${String(input)}: a dot parts a schema from its table, so a schema with one in its name cannot be read`,
        }),
      )
      .exactOptional(),
    schemaOnly: z.boolean().default(false),
    sourceUri: z.string(
      "--source-uri is required: name the database to read, e.g. --source-uri postgresql://user@host:5432/database",
    ),
    table: z.array(z.string()).exactOptional(),
  })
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
