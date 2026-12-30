import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS,
  findSubjectNamed,
  seedServices,
  startAffirmancyDatabase,
} from "../../../../../../../../../testing/affirmancy-database.fixture";

import { KabbalahWorld } from "./kabbalah-world.entities";
import { KabbalahWorldService } from "./kabbalah-world.service";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The four worlds in rank order, with their emoji. */
const WORLDS = [
  ["Atziluth (Emanation)", "atziluth", "🪔"],
  ["Briah (Creation)", "briah", "🎨"],
  ["Yetzirah (Formation)", "yetzirah", "🗿"],
  ["Assiah (Action)", "assiah", "🛠️"],
] as const;

let database: DatabaseTestingModule;

/** Seeds the worlds, as the seed command does. */
async function seedAll(): Promise<void> {
  await seedServices(database, [KabbalahWorldService]);
}

describe(KabbalahWorldService, () => {
  beforeAll(async (): Promise<void> => {
    database = await startAffirmancyDatabase({
      extraProviders: [KabbalahWorldService],
    });
    await seedAll();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    await database.close();
  }, AFFIRMANCY_DATABASE_TIMEOUT_MILLISECONDS);

  it.each(WORLDS)(
    "seeds %s with the slug %s and the emoji %s",
    async (name, slug, emoji) => {
      await expect(
        findSubjectNamed(database, "kabbalah-world", name),
      ).resolves.toMatchObject({ emoji, slug });
    },
  );

  it("seeds twice and leaves every row identical", async () => {
    const before = await database.repository(KabbalahWorld).find({
      order: { rank: "ASC" },
    });

    await seedAll();

    await expect(
      database.repository(KabbalahWorld).find({ order: { rank: "ASC" } }),
    ).resolves.toStrictEqual(before);
    expect(before).toHaveLength(4);
  });

  it("repairs a drifted emoji, keeping the row", async () => {
    const briah = await findSubjectNamed(
      database,
      "kabbalah-world",
      "Briah (Creation)",
    );

    await database
      .repository(KabbalahWorld)
      .update({ id: briah.id }, { emoji: "🔱" });
    await seedAll();

    await expect(
      database.repository(KabbalahWorld).findOneByOrFail({ id: briah.id }),
    ).resolves.toMatchObject({ emoji: "🎨" });
  });
});
