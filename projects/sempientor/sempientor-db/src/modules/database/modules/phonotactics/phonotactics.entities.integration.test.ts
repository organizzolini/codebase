import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import {
  PhonotacticBiphone,
  PhonotacticSegment,
  syllableSlot,
} from "./phonotactics.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/**
 * Round-trips learned phonotactic statistics through a throwaway Postgres
 * migrated by the real migrations, and asserts the natural keys a learner
 * upserts by.
 */
describe("phonotactics entities", () => {
  let database: DatabaseTestingModule;

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      extensions: ["vector"],
      migrations: [...SEMPIENTOR_DATABASE_MIGRATIONS],
      project: "sempientor",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate table phonotactic_segments, phonotactic_biphones",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("round-trips a segment with its position, count and probability", async () => {
    expect.hasAssertions();

    const segments = database.repository(PhonotacticSegment);
    const saved = await segments.save(
      segments.create({
        occurrences: 12_345_678_901,
        probability: 0.25,
        segment: "p",
        slot: syllableSlot.onset,
        slotIndex: 0,
      }),
    );

    await expect(
      segments.findOneByOrFail({ id: saved.id }),
    ).resolves.toMatchObject({
      occurrences: 12_345_678_901,
      probability: 0.25,
      segment: "p",
      slot: "onset",
      slotIndex: 0,
    });
  });

  it("lets an upsert by slot, index and segment keep one row and rejects a duplicate", async () => {
    expect.hasAssertions();

    const segments = database.repository(PhonotacticSegment);
    const key = ["slot", "slotIndex", "segment"];
    const row = { segment: "t", slot: syllableSlot.coda, slotIndex: 0 };

    await segments.upsert({ ...row, occurrences: 3, probability: 0.3 }, key);
    await segments.upsert({ ...row, occurrences: 9, probability: 0.9 }, key);

    await expect(segments.find()).resolves.toMatchObject([
      { occurrences: 9, probability: 0.9, ...row },
    ]);
    await expect(
      segments.insert({ ...row, occurrences: 1, probability: 1 }),
    ).rejects.toThrow(/phonotactic_segments_slot_index_segment/);
    await expect(
      segments.insert({ ...row, occurrences: 1, probability: 1, slotIndex: 1 }),
    ).resolves.toBeDefined();
  });

  it("round-trips a biphone and lets an upsert by the pair keep one row", async () => {
    expect.hasAssertions();

    const biphones = database.repository(PhonotacticBiphone);
    const key = ["preceding", "following"];
    const pair = { following: "t", preceding: "æ" };

    await biphones.upsert({ ...pair, occurrences: 2, probability: 0.5 }, key);
    await biphones.upsert({ ...pair, occurrences: 6, probability: 1 }, key);

    await expect(biphones.find()).resolves.toMatchObject([
      { occurrences: 6, probability: 1, ...pair },
    ]);
    await expect(
      biphones.insert({ ...pair, occurrences: 1, probability: 1 }),
    ).rejects.toThrow(/phonotactic_biphones_preceding_following/);
  });
});
