import { z } from "zod";

import { IDENTIFIER_PATTERN } from "../postgresql/modules/analytical-ingest/analytical-ingest.constants";
import { PROJECT_NAME_PATTERN } from "../postgresql/postgresql.constants";

// 🔐 Private Constants

/** Message: why `--environment` is missing or not one of the environments. */
const environmentMessage = ({ input }: { readonly input?: unknown }): string =>
  input === undefined
    ? "--environment is required: local, production, or staging"
    : "--environment must be local, production, or staging";

// 🔑 Public Constants

/** The `ingest-analytical-data` help line. */
export const INGEST_ANALYTICAL_DATA_DESCRIPTION =
  "Copy a schema's tables into their DuckLake analytical twins by calling the schema's ingest procedure";

/** Where a run can ingest: local, or a cluster database. */
export const INGEST_ANALYTICAL_DATA_ENVIRONMENTS = [
  "local",
  "production",
  "staging",
] as const;

/** The options, and the message each bad one fails with. */
export const INGEST_ANALYTICAL_DATA_OPTIONS_SCHEMA = z.object({
  dryRun: z.boolean().optional(),
  environment: z.enum(INGEST_ANALYTICAL_DATA_ENVIRONMENTS, {
    error: environmentMessage,
  }),
  project: z
    .string({
      error:
        "--project is required: name the project whose database to ingest, e.g. --project caelundas",
    })
    .regex(
      PROJECT_NAME_PATTERN,
      "--project must be lowercase letters, digits, and underscores, starting with a letter",
    ),
  replace: z.boolean().optional(),
  schema: z
    .string({
      error:
        "--schema is required: name the source schema, e.g. --schema calendar",
    })
    .regex(
      IDENTIFIER_PATTERN,
      "--schema must be lowercase letters, digits, and underscores, starting with a letter or underscore",
    ),
  table: z
    .array(
      z
        .string()
        .regex(
          IDENTIFIER_PATTERN,
          "--table must be lowercase letters, digits, and underscores, starting with a letter or underscore",
        ),
    )
    .optional(),
});

/** Options the command line cannot run with, found before anything connects. */
export class IngestAnalyticalDataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = IngestAnalyticalDataError.name;
  }
}
