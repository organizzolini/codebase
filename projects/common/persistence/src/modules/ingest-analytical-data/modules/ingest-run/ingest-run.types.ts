// 🏷️ Types

import type { PostgresConnection } from "../../../postgresql/postgresql.types";

/** The database an ingest writes to. */
export type IngestRunEnvironment = "local" | "production" | "staging";

/** A validated ingest: which database, which schema's tables, and how. */
export interface IngestRunPlan {
  /** Do everything but the writes, and say how many rows each table would copy. */
  readonly dryRun: boolean;

  /** The database to ingest into. */
  readonly environment: IngestRunEnvironment;

  /** The local database, read from the project's variables; only for `local`. */
  readonly local?: PostgresConnection | undefined;

  /** The project whose database is ingested. */
  readonly project: string;

  /** Whether to drop and rebuild the DuckLake data, rather than only refreshing it. */
  readonly replace: boolean;

  /** The source schema whose tables are copied. */
  readonly schema: string;

  /** The tables to copy; every table with an analytical counterpart when not given. */
  readonly tables?: readonly string[] | undefined;
}

/** An open connection to the plan's database. */
export interface IngestRunSession {
  readonly close: () => Promise<void>;
  readonly connection: Omit<PostgresConnection, "schema">;
  readonly label: string;
}
