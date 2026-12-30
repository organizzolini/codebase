import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";
import {
  pauseCronJob,
  startPostgresContainer,
} from "@codebase/persistence/testing";

import { Migration1798200000000 } from "../../../../../migrations/1798200000000-migration";
import { ANALYTICAL_INGEST_JOB } from "../../../../../testing/undo-migrations";
import {
  DATABASE_ENTITIES,
  LEXICO_DATABASE_MIGRATIONS,
} from "../../../database/data-source.constants";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";

// 🔐 Private Constants

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Every column of each copy, in the order both tables are compared. */
const COPIES = {
  inflections:
    'id, lexeme_id, "type", declension::text, conjugation::text, gender::text, degree::text, adverb_type::text, "case"::text, other',
  lexemes:
    "id, created_at, created_by, updated_at, updated_by, deleted_at, deleted_by, disambiguator, etymology, lemma, part_of_speech::text, first_letter, frequency, alphabetical",
} as const;

// 🧪 Tests

describe("analytical tables", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let owner: DataSource;
  let admin: DataSource;

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
    });
    owner = await createDataSource(
      {
        entities: [...DATABASE_ENTITIES],
        migrations: [...LEXICO_DATABASE_MIGRATIONS],
        project: "lexico",
      },
      container.environment,
    ).initialize();
    admin = await new DataSource({
      type: "postgres",
      ...container.admin,
    }).initialize();
    // DuckLake's background worker commits snapshots of its own, which can fail
    // an ingest it overlaps; the next run retries, but a test runs once.
    await admin.query("ALTER SYSTEM SET ducklake.maintenance_enabled = off");
    await admin.query("SELECT pg_reload_conf()");
    await deactivateJob();
    await owner.query(
      `INSERT INTO lexico.lexemes (lemma, part_of_speech) VALUES ('amor', 'noun'), ('ā', 'preposition'), ('et', 'conjunction')`,
    );
    // Every attribute the catalog groups by, and no inflection for "et".
    await owner.query(
      `INSERT INTO lexico.inflections ("type", lexeme_id, declension, gender)
       SELECT 'noun', id, '', 'masculine' FROM lexico.lexemes WHERE lemma = 'amor'`,
    );
    await owner.query(
      `INSERT INTO lexico.inflections ("type", lexeme_id, "case")
       SELECT 'preposition', id, 'ablative' FROM lexico.lexemes WHERE lemma = 'ā'`,
    );
    await runJob();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await owner.destroy();
    await admin.destroy();
    await container.stop();
  });

  /** The tests run the job's command themselves, so the schedule must not. */
  async function deactivateJob(): Promise<void> {
    await pauseCronJob(container.admin, ANALYTICAL_INGEST_JOB);
  }

  async function jobs(): Promise<unknown[]> {
    return admin.query<unknown[]>(
      "SELECT database, username FROM cron.job WHERE jobname = $1",
      [ANALYTICAL_INGEST_JOB],
    );
  }

  /** Runs what pg_cron would run, without waiting for its minute. */
  async function runJob(): Promise<void> {
    const [job] = await admin.query<{ command: string }[]>(
      "SELECT command FROM cron.job WHERE jobname = $1",
      [ANALYTICAL_INGEST_JOB],
    );
    await owner.query(job?.command ?? "missing job");
  }

  /** Reverses the sort key's migration, the ingestion tables', the meaning vectors', then the copies'. */
  async function undoCopies(): Promise<void> {
    await owner.undoLastMigration();
    await owner.undoLastMigration();
    await owner.undoLastMigration();
    await owner.undoLastMigration();
  }

  /** The rows of one copy and of its table, which a query cannot join. */
  async function compare(
    table: keyof typeof COPIES,
  ): Promise<[unknown[], unknown[]]> {
    const columns = COPIES[table];
    return [
      await owner.query<unknown[]>(
        `SELECT ${columns.replaceAll("::text", "")} FROM lexico_analytical.${table} ORDER BY id`,
      ),
      await owner.query<unknown[]>(
        `SELECT ${columns} FROM lexico.${table} ORDER BY id`,
      ),
    ];
  }

  it("schedules one job in the project's database, as the project's role", async () => {
    await expect(jobs()).resolves.toStrictEqual([
      { database: "lexico_testing", username: "lexico_username" },
    ]);
  });

  it("copies every column and row, enums as text", async () => {
    const [lexemes, sourceLexemes] = await compare("lexemes");
    const [inflections, sourceInflections] = await compare("inflections");

    expect(lexemes).toHaveLength(3);
    expect(lexemes).toStrictEqual(sourceLexemes);
    expect(inflections).toHaveLength(2);
    expect(inflections).toStrictEqual(sourceInflections);
    await expect(
      owner.query<unknown[]>(
        `SELECT lemma, first_letter, part_of_speech FROM lexico_analytical.lexemes WHERE lemma = 'ā'`,
      ),
    ).resolves.toStrictEqual([
      { first_letter: "a", lemma: "ā", part_of_speech: "preposition" },
    ]);
    await expect(
      owner.query<unknown[]>(
        `SELECT declension FROM lexico_analytical.inflections WHERE "type" = 'noun'`,
      ),
    ).resolves.toStrictEqual([{ declension: "" }]);
  });

  it("copies a changed lemma, part of speech and frequency", async () => {
    await owner.query(
      "UPDATE lexico.lexemes SET lemma = 'odium', part_of_speech = 'verb', frequency = 7 WHERE lemma = 'amor'",
    );

    await runJob();

    await expect(
      owner.query<unknown[]>(
        "SELECT lemma, first_letter, part_of_speech, frequency::int FROM lexico_analytical.lexemes WHERE frequency > 0",
      ),
    ).resolves.toStrictEqual([
      {
        first_letter: "o",
        frequency: 7,
        lemma: "odium",
        part_of_speech: "verb",
      },
    ]);
  });

  it("copies a change to an inflection alone", async () => {
    await owner.query(
      `UPDATE lexico.inflections SET gender = 'feminine' WHERE "type" = 'noun'`,
    );

    await runJob();

    await expect(
      owner.query<unknown[]>(
        `SELECT gender FROM lexico_analytical.inflections WHERE "type" = 'noun'`,
      ),
    ).resolves.toStrictEqual([{ gender: "feminine" }]);
  });

  it("copies a soft deletion and a deleted lemma, with its inflection", async () => {
    await owner.query(
      "UPDATE lexico.lexemes SET deleted_at = now() WHERE lemma = 'et'",
    );
    await owner.query("DELETE FROM lexico.lexemes WHERE lemma = 'ā'");

    await runJob();

    await expect(
      owner.query<unknown[]>(
        "SELECT lemma, deleted_at IS NOT NULL AS deleted FROM lexico_analytical.lexemes ORDER BY lemma",
      ),
    ).resolves.toStrictEqual([
      { deleted: true, lemma: "et" },
      { deleted: false, lemma: "odium" },
    ]);
    await expect(
      owner.query<unknown[]>(
        "SELECT count(*)::int AS n FROM lexico_analytical.inflections",
      ),
    ).resolves.toStrictEqual([{ n: 1 }]);
  });

  it("removes the job and the copies on revert, and installs them again", async () => {
    await undoCopies();

    await expect(jobs()).resolves.toStrictEqual([]);
    await expect(
      owner.query<unknown[]>(
        "SELECT to_regclass('lexico_analytical.lexemes') IS NULL AS gone",
      ),
    ).resolves.toStrictEqual([{ gone: true }]);

    await owner.runMigrations({ transaction: "each" });
    await deactivateJob();
    await runJob();

    await expect(
      owner.query<unknown[]>(
        "SELECT count(*)::int AS n FROM lexico_analytical.lexemes",
      ),
    ).resolves.toStrictEqual([{ n: 2 }]);
  });

  it("fills the copies' sort key when it is added, before any ingest", async () => {
    await owner.undoLastMigration();
    await owner.runMigrations({ transaction: "each" });
    await deactivateJob();

    const [copied, source] = await compare("lexemes");

    expect(copied).not.toHaveLength(0);
    expect(copied).toStrictEqual(source);
  });

  it("runs again after failing once its job is scheduled", async () => {
    await undoCopies();
    const runner = owner.createQueryRunner();
    await runner.startTransaction();
    await new Migration1798200000000().up(runner);
    await runner.rollbackTransaction();
    await runner.release();

    await expect(jobs()).resolves.toHaveLength(1);

    await owner.runMigrations({ transaction: "each" });
    await deactivateJob();
    await runJob();

    await expect(jobs()).resolves.toHaveLength(1);
    await expect(
      owner.query<unknown[]>(
        "SELECT count(*)::int AS n FROM lexico_analytical.lexemes",
      ),
    ).resolves.toStrictEqual([{ n: 2 }]);
  });
});
