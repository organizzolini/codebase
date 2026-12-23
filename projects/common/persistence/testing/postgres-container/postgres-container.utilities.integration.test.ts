import { DataSource } from "typeorm";
import { describe, expect, it } from "vitest";

import { postgresDataSourceOptions } from "../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import { CreateWidgets1767225600000 } from "../fixtures/migrations/1767225600000-create-widgets";

import { startPostgresContainer } from "./postgres-container.utilities";

import type { MigrationInterface } from "typeorm";

// 🧪 Tests

/** A migration that always fails, standing in for a broken one. */
class FailingMigration1767225600001 implements MigrationInterface {
  /** Undoes nothing. */
  async down(): Promise<void> {
    await Promise.resolve();
  }

  /** Fails, as a migration with a mistake in its SQL would. */
  async up(): Promise<void> {
    await Promise.reject(new Error("The migration failed."));
  }
}

describe(startPostgresContainer, () => {
  it("starts the local image with the analytical settings and the role's connection", async () => {
    const container = await startPostgresContainer({
      migrations: [CreateWidgets1767225600000],
      project: "fixture",
    });

    try {
      expect(container.environment).toStrictEqual({
        FIXTURE_POSTGRES_DATABASE: "fixture_testing",
        FIXTURE_POSTGRES_HOST: container.connection.host,
        FIXTURE_POSTGRES_PASSWORD: "fixture_password",
        FIXTURE_POSTGRES_PORT: String(container.connection.port),
        FIXTURE_POSTGRES_SCHEMA: "fixture",
        FIXTURE_POSTGRES_USERNAME: "fixture_username",
      });
    } finally {
      await container.stop();
    }
  });

  it("lets a project without DuckLake schedule a pg_cron job as itself, and no role outside cron_scheduler", async () => {
    const container = await startPostgresContainer({
      migrations: [],
      project: "fixture",
    });
    const { database, password, username } = container.connection;
    const cronSession = (
      login: Partial<typeof container.admin> = {},
    ): DataSource =>
      new DataSource(
        postgresDataSourceOptions(
          { ...container.admin, schema: "public", ...login },
          { entities: [], migrations: [] },
        ),
      );
    const admin = cronSession();
    const member = cronSession({ password, username });
    const outsider = cronSession({
      password: "outsider",
      username: "outsider",
    });
    const schedule =
      "SELECT cron.schedule_in_database('fixture-own-job', '0 0 1 1 *', 'SELECT 1', $1)";

    try {
      await admin.initialize();
      await admin.query("CREATE ROLE outsider LOGIN PASSWORD 'outsider'");
      await member.initialize();
      await outsider.initialize();

      await member.query(schedule, [database]);

      await expect(
        member.query<{ jobname: string; username: string }[]>(
          "SELECT jobname, username FROM cron.job",
        ),
      ).resolves.toStrictEqual([{ jobname: "fixture-own-job", username }]);
      await expect(outsider.query(schedule, [database])).rejects.toThrow(
        "permission denied for schema cron",
      );
    } finally {
      await Promise.all(
        [admin, member, outsider]
          .filter((session) => session.isInitialized)
          .map(async (session) => session.destroy()),
      );
      await container.stop();
    }
  });

  it("rejects with the migration's own error when one fails", async () => {
    await expect(
      startPostgresContainer({
        migrations: [FailingMigration1767225600001],
        project: "fixture",
      }),
    ).rejects.toThrow("The migration failed.");
  });

  it("fills a DuckLake table from a Postgres table with insert … select", async () => {
    const container = await startPostgresContainer({
      analytical: true,
      migrations: [],
      project: "fixture",
    });
    const dataSource = new DataSource(
      postgresDataSourceOptions(container.connection, {
        entities: [],
        migrations: [],
      }),
    );

    try {
      await dataSource.initialize();
      await dataSource.query(
        "CREATE TABLE fixture.heap_source (id integer PRIMARY KEY, name text)",
      );
      await dataSource.query(
        "INSERT INTO fixture.heap_source (id, name) VALUES (1, 'a'), (2, 'b')",
      );
      await dataSource.query(
        "CREATE TABLE fixture.lake_target (id integer, name text) USING ducklake",
      );
      await dataSource.query(
        "INSERT INTO fixture.lake_target (id, name) SELECT id, name FROM fixture.heap_source",
      );
      const rows: { id: number; name: string }[] = await dataSource.query(
        "SELECT id, name FROM fixture.lake_target ORDER BY id",
      );

      expect(rows).toStrictEqual([
        { id: 1, name: "a" },
        { id: 2, name: "b" },
      ]);
    } finally {
      if (dataSource.isInitialized) await dataSource.destroy();
      await container.stop();
    }
  });

  it("creates the vector extension for halfvec columns and an HNSW index", async () => {
    const container = await startPostgresContainer({
      extensions: ["vector"],
      migrations: [],
      project: "sempientor",
    });
    const dataSource = new DataSource(
      postgresDataSourceOptions(container.connection, {
        entities: [],
        migrations: [],
      }),
    );

    try {
      await dataSource.initialize();
      await dataSource.query(
        "CREATE TABLE chunks (id integer PRIMARY KEY, embedding halfvec(4096))",
      );
      await dataSource.query(
        "CREATE INDEX chunks_embedding_index ON chunks USING hnsw ((subvector(embedding, 1, 1024)::halfvec(1024)) halfvec_cosine_ops)",
      );
      const literal = `[${Array.from({ length: 4096 }, () => "1").join(",")}]`;
      await dataSource.query(
        "INSERT INTO chunks (id, embedding) VALUES (1, $1::halfvec(4096))",
        [literal],
      );
      const rows: { id: number }[] = await dataSource.query(
        "SELECT id FROM chunks ORDER BY subvector(embedding, 1, 1024)::halfvec(1024) <=> subvector($1::halfvec(4096), 1, 1024)::halfvec(1024) LIMIT 1",
        [literal],
      );

      expect(rows).toStrictEqual([{ id: 1 }]);
    } finally {
      if (dataSource.isInitialized) await dataSource.destroy();
      await container.stop();
    }
  });

  it("creates the roaringbitmap extension for the project role to use", async () => {
    const container = await startPostgresContainer({
      extensions: ["roaringbitmap"],
      migrations: [],
      project: "fixture",
    });
    const dataSource = new DataSource(
      postgresDataSourceOptions(container.connection, {
        entities: [],
        migrations: [],
      }),
    );

    try {
      await dataSource.initialize();
      // A project's own migration may repeat this, though its role could not create it.
      await dataSource.query(
        "CREATE EXTENSION IF NOT EXISTS roaringbitmap SCHEMA fixture",
      );
      const rows: {
        selected: string;
        shared: number;
        union_size: number;
        version: string;
        wide_type: string;
      }[] = await dataSource.query(
        `SELECT
          (SELECT extversion FROM pg_extension WHERE extname = 'roaringbitmap') AS version,
          rb_and_cardinality(rb_build('{1,2,3}'), rb_build('{2,3,4}'))::integer AS shared,
          rb_to_array(rb_select(rb_build('{1,2,3,4,5}'), 2, 1))::text AS selected,
          (SELECT rb_cardinality(rb_or_agg(bitmap))::integer
            FROM (VALUES (rb_build('{1,2}')), (rb_build('{2,3}'))) AS bitmaps(bitmap)) AS union_size,
          to_regtype('roaringbitmap64')::text AS wide_type`,
      );

      expect(rows).toStrictEqual([
        {
          selected: "{2,3}",
          shared: 2,
          union_size: 3,
          version: "1.3",
          wide_type: "roaringbitmap64",
        },
      ]);
    } finally {
      if (dataSource.isInitialized) await dataSource.destroy();
      await container.stop();
    }
  });
});
