import pluralize from "pluralize";
import { SnakeNamingStrategy } from "typeorm-naming-strategies";

// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix keeps the root's admin `POSTGRES_*` login out of apps. */
export const POSTGRES_ENVIRONMENT_SUFFIXES = {
  database: "POSTGRES_DATABASE",
  host: "POSTGRES_HOST",
  password: "POSTGRES_PASSWORD",
  port: "POSTGRES_PORT",
  schema: "POSTGRES_SCHEMA",
  username: "POSTGRES_USERNAME",
} as const;

/** Every connection field, in the order the variables are listed. */
export const POSTGRES_CONNECTION_FIELDS = [
  "database",
  "host",
  "password",
  "port",
  "schema",
  "username",
] as const satisfies readonly (keyof typeof POSTGRES_ENVIRONMENT_SUFFIXES)[];

/** Extension column types TypeORM rejects as unknown, accepted by every data source. */
export const EXTENSION_COLUMN_TYPES = ["roaringbitmap"] as const;

/** Where the shared local Docker Postgres listens. */
export const DEFAULT_POSTGRES_HOST = "localhost";

/** The port the shared local Docker Postgres publishes. */
export const DEFAULT_POSTGRES_PORT = 5432;

/** Lowercase, starting with a letter, so SQL needs no quoting. */
export const PROJECT_NAME_PATTERN = /^[a-z][a-z0-9_]*$/;

// Held for one transaction, so a transaction-mode pooler cannot strand it.
/** Advisory lock key serializing migrations across instances starting at once. */
export const MIGRATION_LOCK_KEY = 7_361_040_911;

/** A project's read-only login, the chart's `<project>_reader` role. */
export const postgresReaderRole = (project: string): string =>
  `${project}_reader`;

/** Schemas no read-only login is granted on. */
export const POSTGRES_READER_REFUSED_SCHEMA_PATTERN =
  /^(?:cron|ducklake|public)$|_analytical$/;

/** Injection token for the options `PostgresqlModule.forRoot` receives. */
export const DATABASE_OPTIONS = Symbol("DATABASE_OPTIONS");

/** Snake-case, plural table names; join tables sorted from both sides. */
export const PluralSnakeNamingStrategy: new () => SnakeNamingStrategy = class extends SnakeNamingStrategy {
  /** Builds a deterministic join table name from both entity table names. */
  override joinTableName(
    firstEntityName: string,
    secondEntityName: string,
  ): string {
    const firstTableName = super.tableName(firstEntityName, firstEntityName);
    const secondTableName = super.tableName(secondEntityName, secondEntityName);

    return [pluralize(firstTableName), pluralize(secondTableName)]
      .toSorted()
      .join("_");
  }

  /** Converts a base table name to the plural table name used in the schema. */
  override tableName(targetName: string, userSpecifiedName: string): string {
    return pluralize(super.tableName(targetName, userSpecifiedName));
  }
};

/** A migration that failed, so the connection retry in `PostgresqlModule` gives up rather than repeat it. */
export class MigrationFailedError extends Error {
  override name = "MigrationFailedError";
}
