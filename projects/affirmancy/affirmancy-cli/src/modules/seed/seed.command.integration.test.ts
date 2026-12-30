import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { GrammarService } from "@codebase/affirmancy-db";

import {
  runCommand,
  startAffirmancyCli,
  withApplication,
} from "../../../testing/run-command";

import type { AffirmancyCli } from "../../../testing/run-command";
import type { INestApplicationContext } from "@nestjs/common";

const SCHEMA_NAME = "affirmancy";

/** The pipeline's tables, which the seed never writes. */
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

let affirmancy: AffirmancyCli;

/** Runs `seed`, then reads every table back; `beforeSeeding` can break a service. */
async function runSeed(
  beforeSeeding?: (application: INestApplicationContext) => void,
): Promise<SeedRun> {
  const { failures } = await runCommand(
    affirmancy.applicationModule,
    ["seed"],
    beforeSeeding,
  );

  return {
    failures,
    snapshot: await withApplication(
      affirmancy.applicationModule,
      async (application) => snapshotEveryTable(application.get(DataSource)),
    ),
  };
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
    affirmancy = await startAffirmancyCli();
  });

  afterAll(async () => {
    await affirmancy.stop();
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
    expect(first.snapshot["tarot_cards"]?.length).toBeGreaterThan(0);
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
