import { startPostgresContainer } from "../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.utilities";
import { runCliCommandLine } from "../../command-line-runner";
import {
  connectDataSource,
  postgresUri,
} from "../../fixtures/fixture-persistence";

import type { CommandLineResult } from "../../command-line-runner";

/** An empty Postgres to import a dump into. */
export interface ImportTarget {
  readonly close: () => Promise<void>;

  /** The password no output may show. */
  readonly password: string;

  /** Rows of `sql` run against the target. */
  readonly rows: (sql: string) => Promise<unknown[]>;

  /** Imports the dump with `argv`, into this target by default. */
  readonly runImport: (
    argv: readonly string[],
    targetUri?: string,
  ) => Promise<CommandLineResult>;
}

/** What to dump for a test to import. */
interface ImportTargetOptions {
  /** `--data`, `--ddl`, or both. */
  readonly content: readonly string[];

  /** Where the dump is written. */
  readonly dump: string;

  /** Builds and fills the tables in a source database of their own. */
  readonly sourceSql: string;

  readonly tables: readonly string[];
}

/**
 * Dumps `tables` of a source database built from `sourceSql`, then resolves an
 * empty target to import that dump into.
 */
export async function startImportTarget({
  content,
  dump,
  sourceSql,
  tables,
}: ImportTargetOptions): Promise<ImportTarget> {
  const source = await startPostgresContainer({
    migrations: [],
    project: "fixture",
  });
  try {
    const dataSource = await connectDataSource(source.connection);
    try {
      await dataSource.query(sourceSql);
    } finally {
      await dataSource.destroy();
    }
    const exported = await runCliCommandLine({
      argv: [
        "postgresql-export",
        "--source-uri",
        postgresUri(source.connection),
        ...tableOptions(tables),
        ...content,
        "--file",
        dump,
      ],
    });
    if (exported.exitCode !== 0) throw new Error(exported.stderr);
  } finally {
    await source.stop();
  }

  const target = await startPostgresContainer({
    migrations: [],
    project: "fixture",
  });
  const targetDataSource = await connectDataSource(target.connection);

  return {
    close: async () => {
      await targetDataSource.destroy();
      await target.stop();
    },
    password: target.connection.password,
    rows: async (sql) => {
      const rows: unknown[] = await targetDataSource.query(sql);
      return rows;
    },
    runImport: async (argv, targetUri = postgresUri(target.connection)) =>
      runCliCommandLine({
        argv: [
          "postgresql-import",
          "--target-uri",
          targetUri,
          "--file",
          dump,
          ...argv,
        ],
      }),
  };
}

/** A `--table` option for each of `tables`. */
export function tableOptions(tables: readonly string[]): string[] {
  return tables.flatMap((table) => ["--table", table]);
}
