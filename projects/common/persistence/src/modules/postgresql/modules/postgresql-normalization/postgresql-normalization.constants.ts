import { z } from "zod";

import type { PostgresNormalizationGrade } from "./postgresql-normalization.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Grades of findings that hold in every row read. */
export const POSTGRES_NORMALIZATION_CONFIRMED_GRADES: ReadonlySet<PostgresNormalizationGrade> =
  new Set<PostgresNormalizationGrade>(["declared", "observed", "sampled"]);

/** The parts of a report, in order, by the grades in each. */
export const POSTGRES_NORMALIZATION_CERTAINTIES: readonly {
  readonly grades: ReadonlySet<PostgresNormalizationGrade>;
  readonly title: string;
}[] = [
  { grades: POSTGRES_NORMALIZATION_CONFIRMED_GRADES, title: "Confirmed" },
  {
    grades: new Set<PostgresNormalizationGrade>(["near"]),
    title: "Almost true",
  },
  {
    grades: new Set<PostgresNormalizationGrade>(["suspected"]),
    title: "Suspected",
  },
];

/** Opens a transaction that cannot write and sees one moment. */
export const POSTGRES_NORMALIZATION_BEGIN_SQL: readonly string[] = [
  "BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY",
  "SET LOCAL statement_timeout = '60s'",
  // So a migration at work costs its own table only, and not a minute each.
  "SET LOCAL lock_timeout = '5s'",
];

/** An error standing for several, one per address of a host. */
export const POSTGRES_NORMALIZATION_ERRORS_SCHEMA = z.object({
  errors: z.array(z.unknown()),
});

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
    schema: z.array(z.string()).exactOptional(),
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
