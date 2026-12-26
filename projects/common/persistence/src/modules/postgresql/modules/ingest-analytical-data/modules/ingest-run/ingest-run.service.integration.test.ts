import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { LoggerService } from "@codebase/observability";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  pauseCronJob,
  startPostgresContainer,
} from "../../../../../../../testing/postgres-container/postgres-container.utilities";
import { PostgresqlPortForwardService } from "../../../../../postgresql-sync/modules/postgresql-port-forward/postgresql-port-forward.service";
import { AnalyticalIngestService } from "../../../analytical-ingest/analytical-ingest.service";
import { postgresDataSourceOptions } from "../../../postgresql-connection/postgresql-connection.utilities";

import { IngestRunService } from "./ingest-run.service";

import type { StartedPostgresContainer } from "../../../../../../../testing/postgres-container/postgres-container.types";
import type { MigrationInterface, QueryRunner } from "typeorm";

/** The service the fixture's migrations install through. */
const ANALYTICAL_INGEST = new AnalyticalIngestService(
  createMock<LoggerService>(),
);

// 🧩 Helpers

/** A table and a materialized view over it, each with a DuckLake twin, and a view under a former name in both schemas. */
class FixtureMigration1700000000002 implements MigrationInterface {
  public async down(): Promise<void> {}

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE fixture.event (id integer);
       INSERT INTO fixture.event SELECT generate_series(1, 5);
       CREATE MATERIALIZED VIEW fixture.event_head AS SELECT id FROM fixture.event WHERE id <= 2;
       CREATE VIEW fixture.former_event AS SELECT id FROM fixture.event`,
    );
    await ANALYTICAL_INGEST.install(queryRunner, "fixture", [
      "event",
      "event_head",
    ]);
    await queryRunner.query(
      `CREATE TABLE fixture_analytical.event (id integer) USING ducklake;
       CREATE TABLE fixture_analytical.event_head (id integer) USING ducklake;
       CREATE VIEW fixture_analytical.former_event AS SELECT id FROM fixture_analytical.event`,
    );
  }
}

// 🧪 Tests

describe(IngestRunService, () => {
  let container: StartedPostgresContainer;

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [FixtureMigration1700000000002],
      project: "fixture",
    });
    // The test ingests itself, so pg_cron's own minute must not.
    await pauseCronJob(
      container.admin,
      "ingest_analytical_data/fixture_testing/fixture",
    );
  });

  afterAll(async () => {
    await container.stop();
  });

  it("copies every analytical table by default, a materialized view's included and a view left out", async () => {
    const { connection } = container;
    const { instance } = await buildTestingModule(IngestRunService, {
      mocks: [LoggerService, PostgresqlPortForwardService],
    });

    await instance.run({
      dryRun: false,
      environment: "local",
      local: { ...connection, schema: "fixture" },
      project: "fixture",
      replace: false,
      schema: "fixture",
      tables: undefined,
    });

    const dataSource = new DataSource(
      postgresDataSourceOptions(connection, { entities: [], migrations: [] }),
    );
    await dataSource.initialize();
    const rows = await dataSource.query<unknown[]>(
      `SELECT (SELECT count(*) FROM fixture_analytical.event)::int AS events,
              (SELECT count(*) FROM fixture_analytical.event_head)::int AS heads`,
    );
    await dataSource.destroy();

    expect(rows).toStrictEqual([{ events: 5, heads: 2 }]);
  });
});
