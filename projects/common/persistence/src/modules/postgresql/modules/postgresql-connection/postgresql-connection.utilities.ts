import { DataSource, MigrationExecutor } from "typeorm";
import { z } from "zod";

import { generatedEntitiesOf } from "../../../render/modules/render-entities/modules/render-entities-generated/render-entities-generated.utilities";
import {
  DEFAULT_POSTGRES_HOST,
  DEFAULT_POSTGRES_PORT,
  EXTENSION_COLUMN_TYPES,
  MIGRATION_LOCK_KEY,
  MigrationFailedError,
  PluralSnakeNamingStrategy,
  POSTGRES_CONNECTION_FIELDS,
  POSTGRES_ENVIRONMENT_SUFFIXES,
  POSTGRES_READER_REFUSED_SCHEMA_PATTERN,
  POSTGRES_READER_ROLE,
  PROJECT_NAME_PATTERN,
} from "../../postgresql.constants";

import type {
  PostgresConnection,
  PostgresConnectionField,
  PostgresConnectionSource,
  PostgresDataSourceOptions,
  PostgresDataSourceSettings,
  PostgresEnvironmentShape,
  PostgresEnvironmentSource,
  PostgresProject,
  PostgresqlOptions,
  PostgresSettingsShape,
} from "../../postgresql.types";
import type {
  DataSourceOptions,
  EntityManager,
  EntityTarget,
  QueryRunner,
} from "typeorm";

// 🌎 Public Functions

/**
 * Throws, naming each missing variable, unless `shape` has a key for every
 * `<PROJECT>_POSTGRES_*` variable. Types {@link postgresEnvironmentSchema}'s keys.
 */
export function assertPostgresEnvironmentKeys<Project extends string>(
  shape: Readonly<Record<string, z.ZodType>>,
  project: Project,
): asserts shape is PostgresEnvironmentShape<Project> {
  const missing: string[] = [];

  for (const key of postgresEnvironmentKeys(project)) {
    if (!(key in shape)) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `The Postgres environment schema for '${project}' lacks ${missing.join(", ")}.`,
    );
  }
}

/**
 * The `DataSource` a project's TypeORM command-line entry exports, built from
 * the same options as `PostgresqlModule.forRoot`. Reads only the project's
 * `<PROJECT>_POSTGRES_*` variables.
 */
export function createDataSource(
  { project, ...settings }: PostgresqlOptions,
  environment: Readonly<Record<string, unknown>> = process.env,
): DataSource {
  return withExtensionColumnTypes(
    new DataSource(
      postgresDataSourceOptions(postgresConnection({ environment, project }), {
        ...settings,
        entities: withGeneratedEntities(settings.entities),
      }),
    ),
  );
}

/**
 * Opens a data source and applies its pending migrations. A failed migration
 * closes the connection and throws {@link MigrationFailedError}.
 */
export async function openDataSource(
  options: DataSourceOptions,
): Promise<DataSource> {
  const dataSource = withExtensionColumnTypes(new DataSource(options));
  await dataSource.initialize();
  if (Array.isArray(options.migrations) && options.migrations.length > 0) {
    try {
      await runMigrationsLocked(dataSource);
    } catch (error) {
      await dataSource.destroy().catch(() => {});
      throw new MigrationFailedError(
        `The migrations failed: ${error instanceof Error ? error.message : String(error)}`,
        { cause: error },
      );
    }
  }

  return dataSource;
}

/**
 * The connection a project's prefixed variables describe, defaulted the way
 * `postgresEnvironmentSchema` defaults them. Unprefixed variables are never
 * read.
 */
export function postgresConnection({
  environment,
  project,
}: PostgresConnectionSource): PostgresConnection {
  const settings: Record<string, unknown> = {};

  for (const field of POSTGRES_CONNECTION_FIELDS) {
    settings[field] = environment[postgresEnvironmentKey(project, field)];
  }

  return postgresSettingsSchema(project).parse(settings);
}

/**
 * The TypeORM options for `connection`, shared by runtime and command-line
 * data sources. Schema changes only via reviewed migrations, so `synchronize`
 * is off.
 */
export function postgresDataSourceOptions(
  connection: PostgresConnection,
  { entities, migrations }: PostgresDataSourceSettings,
): PostgresDataSourceOptions {
  return {
    database: connection.database,
    entities,
    extra: { options: postgresSearchPathOption(connection.schema) },
    host: connection.host,
    logging: false,
    migrations,
    migrationsRun: false,
    namingStrategy: new PluralSnakeNamingStrategy(),
    password: connection.password,
    port: connection.port,
    schema: connection.schema,
    synchronize: false,
    type: "postgres",
    username: connection.username,
  };
}

/**
 * `connection` as the project's `<PROJECT>_POSTGRES_*` variables: what to
 * stub into the environment for a `PostgresqlModule` to read it back.
 */
export function postgresEnvironment({
  connection,
  project,
}: PostgresEnvironmentSource): Record<string, string> {
  const environment: Record<string, string> = {};

  for (const field of POSTGRES_CONNECTION_FIELDS) {
    environment[postgresEnvironmentKey(project, field)] = String(
      connection[field],
    );
  }

  return environment;
}

/**
 * The variable a project reads `field` from, such as `LEXICO_POSTGRES_DATABASE`.
 * Throws when the name cannot prefix a variable unquoted.
 */
export function postgresEnvironmentKey(
  project: string,
  field: PostgresConnectionField,
): string {
  if (!PROJECT_NAME_PATTERN.test(project)) {
    throw new Error(
      `Project name '${project}' must match ${String(PROJECT_NAME_PATTERN)} to name its Postgres variables, database, schema, and role.`,
    );
  }

  return `${project.toUpperCase()}_${POSTGRES_ENVIRONMENT_SUFFIXES[field]}`;
}

/** The `<PROJECT>_POSTGRES_*` variable names a project reads. */
export function postgresEnvironmentKeys(project: string): string[] {
  const keys: string[] = [];

  for (const field of POSTGRES_CONNECTION_FIELDS) {
    keys.push(postgresEnvironmentKey(project, field));
  }

  return keys;
}

/**
 * The zod fragment for a project's `<PROJECT>_POSTGRES_*` variables, which each
 * application spreads into its own environment schema.
 */
export function postgresEnvironmentSchema<Project extends string>({
  project,
}: PostgresProject<Project>): PostgresEnvironmentShape<Project> {
  const settings = postgresSettingsSchema(project).shape;
  const shape: Record<string, z.ZodType> = {};

  for (const field of POSTGRES_CONNECTION_FIELDS) {
    shape[postgresEnvironmentKey(project, field)] = settings[field];
  }

  assertPostgresEnvironmentKeys(shape, project);

  return shape;
}

/**
 * The startup parameter setting the session's `search_path` to `schema` alone.
 * `public` is left off, so unqualified DDL fails.
 */
export function postgresSearchPathOption(schema: string): string {
  assertUnquotedSchema(schema);

  return `-c search_path=${schema}`;
}

/**
 * Sets a transaction's `search_path` to `schema` alone. A pooler drops the
 * startup parameter, and `set local` ends with the transaction.
 */
export function postgresSetLocalSearchPath(schema: string): string {
  assertUnquotedSchema(schema);

  return `set local search_path to ${schema}`;
}

/**
 * Connection fields defaulted from the project's name: database
 * `<project>_development`, schema `<project>`, role `<project>_username`. A set
 * schema must match the name pattern.
 */
export function postgresSettingsSchema(
  project: string,
): z.ZodObject<PostgresSettingsShape> {
  return z.object({
    database: z.string().min(1).default(`${project}_development`),
    host: z.string().min(1).default(DEFAULT_POSTGRES_HOST),
    password: z.string().default(`${project}_password`),
    port: z.coerce.number().int().positive().default(DEFAULT_POSTGRES_PORT),
    schema: z.string().regex(PROJECT_NAME_PATTERN).default(project),
    username: z.string().min(1).default(`${project}_username`),
  });
}

/**
 * Refreshes each materialized `ViewEntity` in `views` in order, without locking readers; the one statement TypeORM cannot write.
 */
export async function refreshMaterializedViews(
  manager: EntityManager,
  views: readonly EntityTarget<object>[],
): Promise<void> {
  for (const view of views) {
    const { tablePath } = manager.dataSource.getMetadata(view);
    const parts: string[] = [];
    for (const part of tablePath.split(".")) {
      parts.push(manager.dataSource.driver.escape(part));
    }
    await manager.query(
      `refresh materialized view concurrently ${parts.join(".")}`,
    );
  }
}

// The lock lives and dies with the transaction, so it holds through a
// transaction-mode pooler; later instances find nothing left to apply.
/**
 * Applies pending migrations, then the read-only login's grants, in one locked
 * transaction, so instances starting together take turns.
 */
export async function runMigrationsLocked(
  dataSource: DataSource,
): Promise<void> {
  const runner = dataSource.createQueryRunner();
  await runner.connect();
  try {
    await runner.startTransaction();
    await runner.query(
      `select pg_advisory_xact_lock(${String(MIGRATION_LOCK_KEY)})`,
    );
    // The migrations' DDL names no schema, and a pooler between here and Postgres drops the
    // startup `search_path`, which put a first run's tables in `public`.
    const schema =
      "schema" in dataSource.options ? dataSource.options.schema : undefined;
    if (schema) {
      await runner.query(postgresSetLocalSearchPath(schema));
    }
    // Given the runner, the executor joins its open transaction and leaves the commit to this function.
    await new MigrationExecutor(dataSource, runner).executePendingMigrations();
    if (schema) await grantReader(runner, schema);
    await runner.commitTransaction();
  } catch (error) {
    try {
      await runner.rollbackTransaction();
    } catch {
      // The rollback failing must not hide the error that caused it.
    }
    throw error;
  } finally {
    await runner.release();
  }
}

/**
 * `entities` plus the edge, node, and graph entities that each `@Graph` or
 * `@DirectedAcyclicGraph` among them generates, so a project lists only the
 * graph entity.
 */
export function withGeneratedEntities(
  entities: PostgresDataSourceSettings["entities"],
): PostgresDataSourceSettings["entities"] {
  return Array.isArray(entities)
    ? [...entities, ...generatedEntitiesOf(entities)]
    : entities;
}

// 🔏 Private Functions

/**
 * Refuses a schema name that could not be written unquoted in a search path.
 */
function assertUnquotedSchema(schema: string): void {
  if (!PROJECT_NAME_PATTERN.test(schema)) {
    throw new Error(
      `Schema '${schema}' must match ${String(PROJECT_NAME_PATTERN)} to be set as the search path unquoted.`,
    );
  }
}

// Never `pg_read_all_data` or DuckLake access: DuckDB reads server files. Relations
// the owner cannot grant are skipped, since granting one raises and would block the start.
/** Lets the read-only login, where it exists, read what `schema` holds. */
async function grantReader(runner: QueryRunner, schema: string): Promise<void> {
  if (POSTGRES_READER_REFUSED_SCHEMA_PATTERN.test(schema)) return;

  await runner.query(`do $$
declare relation regclass;
begin
  if not exists (select from pg_roles where rolname = '${POSTGRES_READER_ROLE}') then
    return;
  end if;
  grant usage on schema ${schema} to ${POSTGRES_READER_ROLE};
  alter default privileges in schema ${schema} grant select on tables to ${POSTGRES_READER_ROLE};
  alter default privileges in schema ${schema} grant select on sequences to ${POSTGRES_READER_ROLE};
  for relation in
    select oid from pg_class
    where relnamespace = '${schema}'::regnamespace
      and relkind in ('r', 'p', 'v', 'm', 'f', 'S') and pg_has_role(relowner, 'usage')
      and not has_table_privilege('${POSTGRES_READER_ROLE}', oid, 'select')
  loop
    execute format('grant select on table %s to ${POSTGRES_READER_ROLE}', relation);
  end loop;
end $$`);
}

// TypeORM's `ColumnType` lists only the types it knows, so the list is widened to push to it.
/** Lets `dataSource` map columns of the types extensions add, such as `roaringbitmap`. */
function withExtensionColumnTypes(dataSource: DataSource): DataSource {
  const supported: unknown[] = dataSource.driver.supportedDataTypes;
  supported.push(...EXTENSION_COLUMN_TYPES);

  return dataSource;
}
