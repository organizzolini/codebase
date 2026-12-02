import { CommandFactory, CommandRunnerService } from "nest-commander";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  GrammarService,
} from "@codebase/affirmancy-db";
import { startPostgresContainer } from "@codebase/persistence/testing";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { INestApplicationContext, Type } from "@nestjs/common";

const SCHEMA_NAME = "affirmancy";

/** The tables the pipeline writes; the seed never does, so they stay empty. */
const PIPELINE_TABLE_NAMES = new Set([
  "affirmation_validations",
  "affirmations",
  "generation_runs",
  "language_model_calls",
  "models",
  "run_documents",
  "run_sources",
]);

/** What one run of `affirmancy-cli seed` left behind. */
interface SeedRun {
  /** What nest-commander handed its service error handler, which `main` turns into exit code 1. */
  readonly failures: readonly Error[];

  /** Every row of every table afterwards, by table name. */
  readonly snapshot: Record<string, unknown[]>;
}

/**
 * The application module, imported once the environment is set: `ConfigModule.forRoot`
 * validates the environment when the module file loads, not when the application starts.
 */
let MainModule: Type<unknown>;
let container: StartedPostgresContainer;
let previousEnvironment: NodeJS.ProcessEnv;

/**
 * Runs `seed` through the real application module and nest-commander runner,
 * as `main` does, then reads every table back. `beforeSeeding` receives the
 * running application, to break a service.
 */
async function runSeed(
  beforeSeeding: (application: INestApplicationContext) => void = () => {},
): Promise<SeedRun> {
  const failures: Error[] = [];
  const application = await CommandFactory.createWithoutRunning(MainModule, {
    abortOnError: false,
    logger: false,
    serviceErrorHandler: (error) => {
      failures.push(error);
    },
  });

  try {
    beforeSeeding(application);
    await application
      .get(CommandRunnerService)
      .run(["node", "affirmancy-cli", "seed"]);

    return {
      failures,
      snapshot: await snapshotEveryTable(application.get(DataSource)),
    };
  } finally {
    await application.close();
  }
}

/** Every row of every table, ordered by id, so two runs can be compared. */
async function snapshotEveryTable(
  dataSource: DataSource,
): Promise<Record<string, unknown[]>> {
  const snapshot: Record<string, unknown[]> = {};

  for (const { tableName } of dataSource.entityMetadatas) {
    snapshot[tableName] = await dataSource.query(
      `SELECT * FROM "${SCHEMA_NAME}"."${tableName}" ORDER BY id`,
    );
  }

  return snapshot;
}

describe("affirmancy-cli seed", () => {
  beforeAll(async () => {
    previousEnvironment = { ...process.env };
    container = await startPostgresContainer({
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
    });
    // No OpenRouter variables: `seed` calls no model, so it starts without them.
    Object.assign(process.env, container.environment);
    ({ MainModule } = await import("../../affirmancy-cli.module"));
  });

  afterAll(async () => {
    for (const key of Object.keys(process.env)) {
      if (!(key in previousEnvironment)) {
        Reflect.deleteProperty(process.env, key);
      }
    }

    Object.assign(process.env, previousEnvironment);
    await container.stop();
  });

  it("fails, and rolls every earlier module back, when the last module throws", async () => {
    const { failures, snapshot } = await runSeed((application) => {
      vi.spyOn(
        application.get(GrammarService, { strict: false }),
        "seed",
      ).mockRejectedValue(new Error("grammar broke"));
    });

    expect(failures.map((failure) => failure.message)).toStrictEqual([
      "grammar broke",
    ]);
    expect(
      Object.entries(snapshot).filter(([, rows]) => rows.length > 0),
    ).toStrictEqual([]);
  });

  it("seeds an empty database, and a second run changes nothing", async () => {
    const first = await runSeed();

    expect(first.failures).toStrictEqual([]);
    // The specification names 28 categories; the Kabbalah world table made it 29.
    expect(first.snapshot["subject_categories"]?.length).toBeGreaterThanOrEqual(
      28,
    );
    expect(
      Object.entries(first.snapshot)
        .filter(
          ([tableName, rows]) =>
            rows.length === 0 && !PIPELINE_TABLE_NAMES.has(tableName),
        )
        .map(([tableName]) => tableName),
    ).toStrictEqual([]);

    const second = await runSeed();

    expect(second.failures).toStrictEqual([]);
    expect(second.snapshot).toStrictEqual(first.snapshot);
  });
});
