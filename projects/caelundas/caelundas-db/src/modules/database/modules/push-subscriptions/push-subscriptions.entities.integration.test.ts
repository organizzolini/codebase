import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { undoMigrationsThrough } from "../../../../../testing/undo-migrations";
import {
  CAELUNDAS_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import { PushSubscription } from "./push-subscriptions.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Repository } from "typeorm";

// 🧪 Tests

/** Starting Postgres and running the migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

describe(PushSubscription, () => {
  let database: DatabaseTestingModule;
  let subscriptions: Repository<PushSubscription>;

  const subscribed = (
    overrides: Partial<PushSubscription> = {},
  ): PushSubscription =>
    Object.assign(new PushSubscription(), {
      authenticationSecret: "secret",
      checkedUntil: new Date("2026-03-04T14:00:00.000Z"),
      endpoint: "https://fcm.googleapis.com/fcm/send/one",
      filtering: { rules: [] },
      firstDay: "2026-03-01",
      lastDay: "2026-03-31",
      link: "?filtering=one",
      moments: ["start", "end"],
      publicKey: "key",
      ...overrides,
    });

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
    subscriptions = database.repository(PushSubscription);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await subscriptions.clear();
  });

  afterAll(async () => {
    await database.close();
  });

  it("is the only table outside the schema that is copied and read", async () => {
    expect.hasAssertions();

    const tables = await database.dataSource.query<{ name: string }[]>(
      `select table_name as name from information_schema.tables where table_schema = 'caelundas_private'`,
    );

    expect(tables).toStrictEqual([{ name: "push_subscriptions" }]);
  });

  it("reads back what it stores, its days as plain dates", async () => {
    expect.hasAssertions();

    await subscriptions.save(subscribed());

    await expect(subscriptions.find()).resolves.toMatchObject([
      {
        checkedUntil: new Date("2026-03-04T14:00:00.000Z"),
        filtering: { rules: [] },
        firstDay: "2026-03-01",
        lastDay: "2026-03-31",
        moments: ["start", "end"],
        summaryTime: null,
      },
    ]);
  });

  it("holds a daily summary with no moment", async () => {
    expect.hasAssertions();

    const summary = { summaryTime: "08:30", summaryZone: "Asia/Tokyo" };

    await subscriptions.save(subscribed({ ...summary, moments: [] }));

    await expect(subscriptions.find()).resolves.toMatchObject([summary]);
  });

  it("holds one query for each browser", async () => {
    expect.hasAssertions();

    await subscriptions.save(subscribed());

    await expect(
      subscriptions.save(subscribed({ link: "?filtering=two" })),
    ).rejects.toThrow("push_subscriptions_natural_key");
  });

  it.each([
    {
      constraint: "push_subscriptions_days",
      overrides: { firstDay: "2026-04-01" },
      title: "days that end before they start",
    },
    {
      constraint: "push_subscriptions_moments",
      overrides: { moments: [] },
      title: "no moment",
    },
    {
      constraint: "push_subscriptions_moments",
      overrides: { moments: ["middle"] },
      title: "a moment it does not know",
    },
    {
      constraint: "push_subscriptions_summary",
      overrides: { summaryTime: "08:30" },
      title: "a daily summary in no zone",
    },
    {
      constraint: "push_subscriptions_summary",
      overrides: { summaryTime: "24:00", summaryZone: "Asia/Tokyo" },
      title: "a daily summary at no time of day",
    },
  ])("refuses $title", async ({ constraint, overrides }) => {
    expect.hasAssertions();

    await expect(subscriptions.save(subscribed(overrides))).rejects.toThrow(
      constraint,
    );
  });

  it("is dropped and created again", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, "1799300000000");

    await expect(subscriptions.find()).rejects.toThrow("does not exist");

    await database.dataSource.runMigrations();

    await expect(subscriptions.find()).resolves.toStrictEqual([]);
  });
});
