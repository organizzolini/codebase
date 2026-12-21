import { DataSource } from "typeorm";
import { describe, expect, it } from "vitest";

import { postgresDataSourceOptions } from "../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import { CreateWidgets1767225600000 } from "../fixtures/migrations/1767225600000-create-widgets";

import {
  POSTGRES_CONTAINER_IMAGES,
  ROARINGBITMAP_DOCKERFILE,
} from "./postgres-container.constants";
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

/** An image no registry serves, standing in for a rate-limited Docker Hub. */
const UNAVAILABLE_IMAGE = "codebase.invalid/postgres:unavailable";

describe(startPostgresContainer, () => {
  it("falls back to the next image when one cannot be pulled", async () => {
    const container = await startPostgresContainer({
      images: [UNAVAILABLE_IMAGE, ...POSTGRES_CONTAINER_IMAGES],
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

  it("names every image it tried when none can be pulled", async () => {
    await expect(
      startPostgresContainer({
        images: [UNAVAILABLE_IMAGE],
        migrations: [],
        project: "fixture",
      }),
    ).rejects.toThrow(/codebase\.invalid\/postgres:unavailable/);
  });

  it("rejects with the migration's own error when one fails", async () => {
    await expect(
      startPostgresContainer({
        migrations: [FailingMigration1767225600001],
        project: "fixture",
      }),
    ).rejects.toThrow("The migration failed.");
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

  it("starts a roaring image whose extension the project role can use", async () => {
    expect.hasAssertions();

    const container = await startPostgresContainer({
      dockerfile: ROARINGBITMAP_DOCKERFILE,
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
      await dataSource.query(
        "CREATE EXTENSION IF NOT EXISTS roaringbitmap SCHEMA fixture",
      );
      const owners: { rolsuper: boolean }[] = await dataSource.query(
        "SELECT r.rolsuper FROM pg_extension e JOIN pg_roles r ON r.oid = e.extowner WHERE e.extname = 'roaringbitmap'",
      );

      expect(owners).toStrictEqual([{ rolsuper: true }]);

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
