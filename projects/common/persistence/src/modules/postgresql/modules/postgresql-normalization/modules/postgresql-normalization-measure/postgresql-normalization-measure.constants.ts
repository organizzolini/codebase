import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The recorded report, in the folder of the database project. */
export const POSTGRES_NORMALIZATION_RECORD = "documentation/normalization.md";

/** The options, and the message each bad one fails with. */
export const POSTGRESQL_NORMALIZATION_MEASURE_SCHEMA = z
  .object({
    check: z.boolean().default(false),
    environment: z
      .enum(
        ["production", "staging"],
        "--environment must be production or staging",
      )
      .exactOptional(),
    format: z
      .enum(["json", "markdown"], "--format must be json or markdown")
      .exactOptional(),
    output: z.string().exactOptional(),
    seedCommand: z.string().exactOptional(),
    sourceUri: z.string().exactOptional(),
    write: z.boolean().default(false),
  })
  .refine(
    ({ environment, seedCommand, sourceUri }) =>
      sourceUri === undefined ||
      (environment === undefined && seedCommand === undefined),
    "--source-uri names a database that has rows, so it takes neither --environment nor --seed-command",
  )
  .refine(
    ({ check, write }) => !(check && write),
    "pass one of --check, which compares with the recorded report, and --write, which records one",
  )
  .refine(
    ({ check, format, output, sourceUri, write }) =>
      !(check || write) ||
      (format === undefined && output === undefined && sourceUri === undefined),
    "--check and --write use the project's recorded report, so they take none of --format, --output and --source-uri",
  );
