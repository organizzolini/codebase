import { Column, Entity } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  startAffirmancyDatabase,
} from "../../../testing/affirmancy-database.fixture";

import { LookupBase } from "./modules/lookup-base/lookup-base.entity";
import { SubjectService } from "./subject.service";

import type { LookupSeed } from "./subject.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

const SCHEMA_NAME = "affirmancy";

const UNIQUE_VIOLATION_CODE = "23505";

/** A test-only lookup table, standing in for the season, suit and rank tables later commits add. */
@Entity({ comment: "A test-only lookup", name: "test_lookups" })
class TestLookup extends LookupBase {
  @Column("text", { nullable: true })
  unused!: null | string;
}

const WINTER_EMOJI = "❄️";

const TEST_LOOKUPS: readonly LookupSeed[] = [
  { emoji: WINTER_EMOJI, meaning: "Cold", name: "Winter" },
  { name: "Summer", symbol: "☀︎" },
];

let database: DatabaseTestingModule;
let subjectService: SubjectService;

async function seedLookups(
  seeds: readonly LookupSeed[],
): Promise<ReadonlyMap<string, TestLookup>> {
  return database.dataSource.transaction(async (entityManager) =>
    subjectService.seedLookups(entityManager, TestLookup, seeds),
  );
}

describe("subjectService lookups", () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({ extraEntities: [TestLookup] });
    await database.dataSource.query(
      `CREATE TABLE "${SCHEMA_NAME}"."test_lookups" (
        id uuid PRIMARY KEY DEFAULT uuidv7(),
        created_at timestamptz NOT NULL DEFAULT now(),
        created_by uuid,
        updated_at timestamptz NOT NULL DEFAULT now(),
        updated_by uuid,
        emoji varchar(32),
        link text,
        meaning text,
        symbol varchar(32),
        name varchar(64) NOT NULL UNIQUE,
        slug varchar(64) NOT NULL UNIQUE,
        unused text
      )`,
    );
    subjectService = database.module.get(SubjectService);
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it("seeds lookups, returning them by name, with their emoji intact", async () => {
    const rows = await seedLookups(TEST_LOOKUPS);

    expect([...rows.keys()]).toStrictEqual(["Winter", "Summer"]);
    await expect(
      database.repository(TestLookup).findOneByOrFail({ name: "Winter" }),
    ).resolves.toMatchObject({ emoji: WINTER_EMOJI, meaning: "Cold" });
    await expect(
      database.repository(TestLookup).findOneByOrFail({ name: "Summer" }),
    ).resolves.toMatchObject({ emoji: null, symbol: "☀︎" });
  });

  it("seeds twice and leaves every row identical", async () => {
    const before = await database.repository(TestLookup).find({
      order: { name: "ASC" },
    });

    await seedLookups(TEST_LOOKUPS);

    await expect(
      database.repository(TestLookup).find({ order: { name: "ASC" } }),
    ).resolves.toStrictEqual(before);
  });

  it("repairs a changed meaning", async () => {
    await database
      .repository(TestLookup)
      .update({ name: "Winter" }, { meaning: "Wrong" });
    await seedLookups(TEST_LOOKUPS);

    await expect(
      database.repository(TestLookup).findOneByOrFail({ name: "Winter" }),
    ).resolves.toMatchObject({ meaning: "Cold" });
  });

  it("derives each slug from the name", async () => {
    await expect(
      database
        .repository(TestLookup)
        .find({ order: { slug: "ASC" } })
        .then((rows) => rows.map(({ slug }) => slug)),
    ).resolves.toStrictEqual(["summer", "winter"]);
  });

  it("matches a row by slug, so a renamed seed changes the name and adds no row", async () => {
    const rowCountBefore = await database.repository(TestLookup).count();

    await seedLookups([
      { emoji: WINTER_EMOJI, meaning: "Cold", name: "WINTER" },
      { name: "Summer", symbol: "☀︎" },
    ]);

    await expect(database.repository(TestLookup).count()).resolves.toBe(
      rowCountBefore,
    );
    await expect(
      database.repository(TestLookup).findOneByOrFail({ slug: "winter" }),
    ).resolves.toMatchObject({ name: "WINTER" });

    await seedLookups(TEST_LOOKUPS);

    await expect(
      database.repository(TestLookup).findOneByOrFail({ slug: "winter" }),
    ).resolves.toMatchObject({ name: "Winter" });
  });

  it("keeps a name unique", async () => {
    await expect(
      database
        .repository(TestLookup)
        .insert({ name: "Winter", slug: "other-winter" }),
    ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
  });

  it("keeps a slug unique", async () => {
    await expect(
      database
        .repository(TestLookup)
        .insert({ name: "Other Winter", slug: "winter" }),
    ).rejects.toMatchObject({ driverError: { code: UNIQUE_VIOLATION_CODE } });
  });
});
