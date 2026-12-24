import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  FIXTURE_DATABASE_TIMEOUT_MILLISECONDS,
  INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  startFixtureDatabase,
} from "../../../../../testing/fixtures/fixture-persistence";
import { PostgresqlCredentialsService } from "../../../postgresql-utilities/modules/postgresql-credentials/postgresql-credentials.service";
import { PostgresqlTablesService } from "../../../postgresql-utilities/modules/postgresql-tables/postgresql-tables.service";

import { PostgresqlRefreshService } from "./postgresql-refresh.service";

import type { FixtureDatabase } from "../../../../../testing/fixtures/fixture-persistence";

describe(PostgresqlRefreshService, () => {
  let database: FixtureDatabase;
  let service: PostgresqlRefreshService;

  beforeAll(async () => {
    database = await startFixtureDatabase();
    const built = await buildTestingModule(PostgresqlRefreshService, {
      providers: [PostgresqlCredentialsService, PostgresqlTablesService],
    });
    service = built.instance;
    // Names sort against the dependencies, and `b_total` reads `z_base` through a plain view.
    for (const statement of [
      "CREATE MATERIALIZED VIEW fixture.z_base AS SELECT display_name FROM fixture.widgets WITH NO DATA",
      "CREATE VIEW fixture.plain AS SELECT display_name FROM fixture.z_base",
      "CREATE MATERIALIZED VIEW fixture.b_total AS SELECT count(*)::int AS total FROM fixture.plain WITH NO DATA",
      'CREATE MATERIALIZED VIEW fixture."A top" AS SELECT total FROM fixture.b_total WITH NO DATA',
    ]) {
      await database.query(statement);
    }
  }, FIXTURE_DATABASE_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.query("TRUNCATE TABLE fixture.parts, fixture.widgets");
    await database.query(
      "INSERT INTO fixture.widgets (display_name) VALUES ('one'), ('two')",
    );
  });

  afterAll(async () => {
    await database.close();
  });

  /** Refreshes the fixture database's `schema` as its owner. */
  const refresh = async ({ dryRun = false, schema = "fixture" } = {}): Promise<
    string[]
  > =>
    service.refresh({
      connection: database.connection,
      dryRun,
      schema,
      tables: ["fixture.widgets"],
    });

  it(
    "names every materialized view in dependency order, and refreshes none, on a dry run",
    async () => {
      expect.hasAssertions();

      await expect(refresh({ dryRun: true })).resolves.toStrictEqual([
        "fixture.z_base",
        "fixture.b_total",
        'fixture."A top"',
      ]);
      await expect(
        database.query("SELECT * FROM fixture.z_base"),
      ).rejects.toThrow(/has not been populated/u);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "populates views never populated, each after those it reads, and analyzes the tables",
    async () => {
      expect.hasAssertions();

      await refresh();

      await expect(
        database.query('SELECT total FROM fixture."A top"'),
      ).resolves.toStrictEqual([{ total: 2 }]);
      await expect(
        database.query(
          "SELECT reltuples::int AS rows FROM pg_class WHERE oid = 'fixture.widgets'::regclass",
        ),
      ).resolves.toStrictEqual([{ rows: 2 }]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "succeeds on a schema with no materialized views",
    async () => {
      expect.hasAssertions();

      await expect(refresh({ schema: "public" })).resolves.toStrictEqual([]);
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );

  it(
    "names the view that cannot be refreshed, keeping the rows",
    async () => {
      expect.hasAssertions();

      await database.query(
        "CREATE MATERIALIZED VIEW fixture.broken AS SELECT 1 / (count(*) - 2) AS ratio FROM fixture.widgets WITH NO DATA",
      );

      await expect(refresh()).rejects.toThrow(
        /materialized view fixture\.broken.*division by zero/su,
      );
      await expect(
        database.query("SELECT id FROM fixture.widgets"),
      ).resolves.toHaveLength(2);

      await database.query("DROP MATERIALIZED VIEW fixture.broken");
    },
    INTEGRATION_TEST_TIMEOUT_MILLISECONDS,
  );
});
