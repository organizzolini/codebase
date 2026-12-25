import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  type DatabaseTestingModule,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { meanderRecord } from "../../../testing/meanders";

import {
  DATABASE_ENTITIES,
  MEANDERAW_DATABASE_MIGRATIONS,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";
import { DatabaseService } from "./database.service";
import { Meander } from "./modules/meander/meander.entities";

// 🧪 Tests

/**
 * Boots `DatabaseModule` from configuration alone and proves the migrations
 * build, revert, and rebuild the schema, beside `database.service.integration.test.ts`.
 */
describe(DatabaseService, () => {
  /**
   * Boots the real `DatabaseModule` from configuration alone, the way the CLI
   * does, against a throwaway Postgres container standing in for the local
   * one, migrated by the project's real migrations: the server's address,
   * credentials, database, and schema all arrive as `MEANDERAW_POSTGRES_*`
   * variables, while the unprefixed `POSTGRES_DB` the workspace root's `.env`
   * sets for the shared container's admin login is ignored.
   */
  describe("connection", () => {
    let database: DatabaseTestingModule;

    beforeAll(async () => {
      // 🎯 The workspace root's `.env`, which Nx loads into every task, names
      // the admin login under the unprefixed variable; it must be ignored.
      vi.stubEnv("POSTGRES_DB", "postgres");

      database = await startDatabaseTestingModule({
        database: DatabaseModule,
        entities: [Meander],
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
        project: "meanderaw",
      });
    });

    afterAll(async () => {
      await database.close();
      vi.unstubAllEnvs();
    });

    it("writes rows into the meanderaw schema, every column in snake case", async () => {
      await database.module
        .get(DatabaseService)
        .save(meanderRecord({ code: "01x02y0" }));

      const columns: { column_name: string }[] = await database.module
        .get(DataSource)
        .query(
          "SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'meanders' ORDER BY column_name",
          [database.container.connection.schema],
        );

      expect(columns.map((column) => column.column_name)).toStrictEqual([
        "code",
        "columns",
        "created_at",
        "created_by",
        "id",
        "is_hardcoded",
        "lattice",
        "repeats",
        "rows",
        "symmetrical_codes",
        "updated_at",
        "updated_by",
      ]);
      expect(database.container.connection.schema).toBe("meanderaw");
    });

    it("reads back the row it wrote", async () => {
      await expect(
        database.module
          .get(DataSource)
          .getRepository(Meander)
          .findOneByOrFail({ code: "01x02y0" }),
      ).resolves.toMatchObject({ code: "01x02y0", isHardcoded: true });
    });

    it("builds the table by migration alone, never by synchronizing", async () => {
      const migrations: unknown[] = await database.module
        .get(DataSource)
        .query(`SELECT name FROM "meanderaw"."migrations" ORDER BY timestamp`);

      expect(migrations).toStrictEqual([
        { name: "Migration1795470728582" },
        { name: "Migration1796600000000" },
        { name: "Migration1798093295626" },
        { name: "Migration1798163924360" },
      ]);
    });
  });

  /** The tables the latest migration drops. */
  const DROPPED_TABLES = [
    "aggregate_markers",
    "characteristic_pair_counts",
    "characteristic_shape_counts",
    "characteristic_value_counts",
    "characteristics",
    "meander_characteristics",
    "shape_counts",
  ];

  /** The tables of `meanderaw`'s schema, sorted, read as the migrations leave them. */
  const TABLES_QUERY = `SELECT table_name FROM information_schema.tables WHERE table_schema = 'meanderaw' AND table_name <> 'migrations' ORDER BY table_name`;

  /**
   * Reverts every migration and runs them again over a throwaway Postgres
   * container, so each `down` is proved to undo what its `up` built, and the
   * schema is proved to build from nothing.
   */
  describe("meanderaw-database migrations", () => {
    let database: DatabaseTestingModule;

    beforeAll(async () => {
      database = await startDatabaseTestingModule({
        database: DatabaseModule,
        entities: [...DATABASE_ENTITIES],
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
        project: "meanderaw",
      });
    });

    afterAll(async () => {
      await database.close();
    });

    it("reverts to an empty schema, one migration at a time, and runs forward again", async () => {
      // The module's own connection runs no migrations, so this one is given them.
      const dataSource = await new DataSource({
        ...database.dataSource.options,
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      }).initialize();

      const tables = [
        { table_name: "attribute_expressions" },
        { table_name: "attribute_expressions_closure" },
        { table_name: "attributes" },
        { table_name: "meander_attributes" },
        { table_name: "meanders" },
      ];

      await expect(
        dataSource.query<unknown[]>(TABLES_QUERY),
      ).resolves.toStrictEqual(tables);

      for (const _migration of MEANDERAW_DATABASE_MIGRATIONS) {
        await dataSource.undoLastMigration();
      }

      await expect(
        dataSource.query<unknown[]>(TABLES_QUERY),
      ).resolves.toStrictEqual([]);

      await dataSource.runMigrations();

      await expect(
        dataSource.query<unknown[]>(TABLES_QUERY),
      ).resolves.toStrictEqual(tables);

      await dataSource.destroy();
    });

    it("recreates the dropped tables empty when the latest migration reverts", async () => {
      expect.hasAssertions();

      const dataSource = await new DataSource({
        ...database.dataSource.options,
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      }).initialize();

      await dataSource.undoLastMigration();

      for (const table of DROPPED_TABLES) {
        await expect(
          dataSource.query<unknown[]>(`SELECT * FROM meanderaw.${table}`),
        ).resolves.toStrictEqual([]);
      }

      await dataSource.runMigrations();

      await expect(
        dataSource.query<unknown[]>(TABLES_QUERY),
      ).resolves.not.toContainEqual({ table_name: "characteristics" });

      await dataSource.destroy();
    });

    it("names the natural key of every surrogate-id table, and the renaming migration reverses and reapplies cleanly", async () => {
      expect.hasAssertions();

      const dataSource = await new DataSource({
        ...database.dataSource.options,
        migrations: [...MEANDERAW_DATABASE_MIGRATIONS],
      }).initialize();
      const naturalKeys = async (): Promise<string[]> => {
        const rows = await dataSource.query<{ name: string }[]>(
          String.raw`select indexname as name from pg_indexes where schemaname = current_schema() and indexname like '%\_natural\_key' order by indexname`,
        );
        return rows.map(({ name }) => name);
      };
      const expected = [
        "attribute_expressions_natural_key",
        "attributes_natural_key",
        "meanders_natural_key",
      ];

      await expect(naturalKeys()).resolves.toStrictEqual(expected);

      // The dropping migration, the attributes one, then the renaming one.
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();
      await dataSource.undoLastMigration();

      await expect(naturalKeys()).resolves.toStrictEqual([]);

      await dataSource.runMigrations();

      await expect(naturalKeys()).resolves.toStrictEqual(expected);

      await dataSource.destroy();
    });
  });

  describe("over an empty database", () => {
    let database: DatabaseTestingModule;

    beforeAll(async () => {
      database = await startDatabaseTestingModule({
        database: DatabaseModule,
        entities: [Meander],
        migrations: [],
        project: "meanderaw",
      });
    });

    afterAll(async () => {
      await database.close();
    });

    it("applies every migration as the application starts", async () => {
      expect.hasAssertions();

      await expect(
        database.dataSource.query<{ count: number }[]>(
          "select count(*)::int as count from migrations",
        ),
      ).resolves.toStrictEqual([
        { count: MEANDERAW_DATABASE_MIGRATIONS.length },
      ]);
    });
  });
});
