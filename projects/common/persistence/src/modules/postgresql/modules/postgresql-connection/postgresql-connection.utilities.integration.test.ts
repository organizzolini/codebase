import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startPostgresContainer } from "@codebase/persistence/testing";

import { CreateWidgets1767225600000 } from "../../../../../testing/fixtures/migrations/1767225600000-create-widgets";
import { CreateRaceProbe1767225700000 } from "../../../../../testing/fixtures/migrations/1767225700000-create-race-probe";
import { Break1767225800000 } from "../../../../../testing/fixtures/migrations/1767225800000-break";
import { MigrationFailedError } from "../../postgresql.constants";

import {
  openDataSource,
  postgresDataSourceOptions,
  runMigrationsLocked,
} from "./postgresql-connection.utilities";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";

// 🧪 Tests

/** The project's read-only login, and another project's. */
const READER_ROLE = "fixture_reader";
const SAMPLE_READER_ROLE = "sample_reader";

/** The password the test gives each read-only login. */
const READER_PASSWORD = "fixture_reader_password";

/** Starting Postgres takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/**
 * Two instances starting at once on a fresh database, as two replicas of an
 * application do: the transaction-scoped advisory lock must let exactly one
 * migrate and the other find nothing to apply, with no error from either.
 */
describe(openDataSource, () => {
  let container: StartedPostgresContainer;

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [],
      project: "race",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await container.stop();
  });

  it("migrates once when two instances start together", async () => {
    const options = postgresDataSourceOptions(container.connection, {
      entities: [],
      migrations: [CreateRaceProbe1767225700000],
    });

    const sources = await Promise.all([
      openDataSource(options),
      openDataSource(options),
    ]);
    const rows = await sources[0].query<{ name: string }[]>(
      `select name from migrations`,
    );
    await Promise.all(sources.map(async (source) => source.destroy()));

    expect(rows).toStrictEqual([{ name: "CreateRaceProbe1767225700000" }]);
  });

  it("applies nothing when the next instance starts", async () => {
    const source = await openDataSource(
      postgresDataSourceOptions(container.connection, {
        entities: [],
        migrations: [CreateRaceProbe1767225700000],
      }),
    );
    const rows = await source.query<{ count: string }[]>(
      `select count(*) from migrations`,
    );
    await source.destroy();

    expect(rows[0]?.count).toBe("1");
  });

  it("throws a MigrationFailedError and leaves the failed migration unrecorded", async () => {
    const options = postgresDataSourceOptions(container.connection, {
      entities: [],
      migrations: [CreateRaceProbe1767225700000, Break1767225800000],
    });

    await expect(openDataSource(options)).rejects.toBeInstanceOf(
      MigrationFailedError,
    );

    const source = new DataSource(options);
    await source.initialize();
    const rows = await source.query<{ count: string }[]>(
      `select count(*) from migrations`,
    );
    await source.destroy();

    expect(rows[0]?.count).toBe("1");
  });

  /** Each project's own login, with a second project's database beside it, as in the cluster. */
  describe("with each project's read-only login", () => {
    let container: StartedPostgresContainer;
    let admin: DataSource;
    let owner: DataSource;
    let reader: DataSource;
    let cronReader: DataSource;
    let sample: DataSource;
    let sampleReader: DataSource;
    let strayReader: DataSource;

    /** Opens a data source on `connection`, with no migrations of its own. */
    async function connect(
      connection: StartedPostgresContainer["admin"],
    ): Promise<DataSource> {
      return openDataSource(
        postgresDataSourceOptions(
          { schema: "public", ...connection },
          { entities: [], migrations: [] },
        ),
      );
    }

    /** Starts the application: its migrations, then the reader's grants. */
    async function start(): Promise<void> {
      const application = await openDataSource(
        postgresDataSourceOptions(container.connection, {
          entities: [],
          migrations: [CreateWidgets1767225600000],
        }),
      );
      await application.destroy();
    }

    beforeAll(async () => {
      container = await startPostgresContainer({
        analytical: true,
        migrations: [],
        project: "fixture",
      });
      // As the container's admin, in the project's database.
      admin = await connect({
        ...container.admin,
        database: container.connection.database,
      });
      owner = await connect(container.connection);

      // Before the login exists, a start grants nothing and succeeds.
      await start();
      await owner.query(
        "CREATE VIEW fixture.widget_names AS SELECT display_name FROM fixture.widgets",
      );
      await owner.query(
        "CREATE MATERIALIZED VIEW fixture.widget_counts AS SELECT count(*) FROM fixture.widgets",
      );
      await owner.query("CREATE SEQUENCE fixture.numbers");
      await owner.query(
        "CREATE TABLE fixture.lake (id integer) USING ducklake",
      );
      // A table the project's role cannot grant must not stop its next start.
      await admin.query("CREATE TABLE fixture.strangers (id integer)");

      for (const role of [READER_ROLE, SAMPLE_READER_ROLE]) {
        await admin.query(
          `CREATE ROLE ${role} LOGIN PASSWORD '${READER_PASSWORD}'`,
        );
      }
      await start();
      await start();

      // Another project: its own login, database and schema.
      const server = await connect(container.admin);
      await server.query(
        "CREATE ROLE sample_username LOGIN PASSWORD 'sample_password'",
      );
      await server.query(
        "CREATE DATABASE sample_testing OWNER sample_username",
      );
      await server.destroy();
      const project = {
        ...container.connection,
        database: "sample_testing",
        password: "sample_password",
        schema: "sample",
        username: "sample_username",
      };
      sample = await connect(project);
      await sample.query("CREATE SCHEMA sample");
      await sample.query("CREATE TABLE sample.secrets (id integer)");
      // As a start with migrations does; the fixture migrations name their own schema.
      await runMigrationsLocked(sample);

      const login = { password: READER_PASSWORD, username: READER_ROLE };
      reader = await connect({ ...container.connection, ...login });
      cronReader = await connect({ ...container.admin, ...login });
      sampleReader = await connect({
        ...project,
        ...login,
        username: SAMPLE_READER_ROLE,
      });
      strayReader = await connect({ ...project, ...login });
    }, CONTAINER_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await Promise.all(
        [
          admin,
          owner,
          reader,
          cronReader,
          sample,
          sampleReader,
          strayReader,
        ].map(async (source) => source.destroy()),
      );
      await container.stop();
    });

    it.each([
      "widgets",
      "widget_names",
      "widget_counts",
      "numbers",
      "migrations",
    ])("lets the reader read %s", async (relation) => {
      const rows = await reader.query<unknown[]>(
        `SELECT * FROM fixture.${relation}`,
      );

      expect(rows).toBeInstanceOf(Array);
    });

    it("lets the reader read what the owner creates, or recreates, later", async () => {
      await owner.query("CREATE TABLE fixture.later (id integer)");
      await owner.query("DROP TABLE fixture.later");
      await owner.query(
        "CREATE TABLE fixture.later (id integer GENERATED ALWAYS AS IDENTITY)",
      );
      await owner.query(
        "CREATE MATERIALIZED VIEW fixture.later_counts AS SELECT count(*) FROM fixture.later",
      );

      const rows = await reader.query<unknown[]>(
        "SELECT * FROM fixture.later, fixture.later_counts",
      );

      expect(rows).toStrictEqual([]);

      const sequence = await reader.query<unknown[]>(
        "SELECT last_value FROM fixture.later_id_seq",
      );

      expect(sequence).toHaveLength(1);
    });

    it("lets the other project's reader read that project's table", async () => {
      const rows = await sampleReader.query<unknown[]>(
        "SELECT * FROM sample.secrets",
      );

      expect(rows).toStrictEqual([]);
    });

    it("refuses the reader another project's table", async () => {
      await expect(
        strayReader.query("SELECT * FROM sample.secrets"),
      ).rejects.toThrow(/permission denied/u);
    });

    it.each([
      "INSERT INTO fixture.widgets (display_name) VALUES ('refused')",
      "UPDATE fixture.widgets SET display_name = 'refused'",
      "DELETE FROM fixture.widgets",
      "TRUNCATE fixture.widgets",
      "DROP TABLE fixture.widgets",
      "CREATE TABLE fixture.refused (id integer)",
      "ALTER SEQUENCE fixture.numbers RESTART",
    ])("refuses the reader the write %s", async (sql) => {
      await expect(reader.query(sql)).rejects.toThrow(
        /permission denied|must be owner/u,
      );
    });

    it("gives the reader no inherited role", async () => {
      const inherited = await admin.query<unknown[]>(
        "SELECT 1 FROM pg_auth_members WHERE member = $1::regrole",
        [READER_ROLE],
      );

      expect(inherited).toStrictEqual([]);
    });

    it.each([
      ["a table its owner cannot grant", "SELECT * FROM fixture.strangers"],
      ["a DuckLake table", "SELECT * FROM fixture.lake"],
      [
        "a server file through DuckDB",
        "SELECT * FROM ducklake.query('SELECT content FROM read_text(''/etc/hostname'')')",
      ],
    ])("refuses the reader %s", async (_name, sql) => {
      await expect(reader.query(sql)).rejects.toThrow(/permission denied/u);
    });

    it("refuses the reader a pg_cron job", async () => {
      await expect(
        cronReader.query("SELECT cron.schedule('1 second', 'SELECT 1')"),
      ).rejects.toThrow(/permission denied/u);
    });

    it("lets the owner read the server file the reader is refused", async () => {
      const rows = await owner.query<unknown[]>(
        "SELECT * FROM ducklake.query('SELECT content FROM read_text(''/etc/hostname'')')",
      );

      expect(rows).toHaveLength(1);
    });
  });
});
