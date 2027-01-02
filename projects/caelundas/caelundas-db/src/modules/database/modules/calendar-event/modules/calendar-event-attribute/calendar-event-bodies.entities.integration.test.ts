import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  runMigrationsBefore,
  undoMigrationsThrough,
} from "../../../../../../../testing/undo-migrations";
import {
  CAELUNDAS_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../../../../data-source.constants";
import { DatabaseModule } from "../../../../database.module";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

// 🧪 Tests

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Each event type, and the body tags its events get. */
const EVENT_TYPES: [string, string[]][] = [
  ["event-type_compound-aspect", []],
  ["event-type_direction", []],
  ["event-type_eclipse", ["body-type_luminary", "body_moon", "body_sun"]],
  ["event-type_lunar-apsis", ["body-type_luminary", "body_moon"]],
  ["event-type_lunar-day", ["body-type_luminary", "body_moon"]],
  ["event-type_lunar-phase", ["body-type_luminary", "body_moon"]],
  ["event-type_sign-transit", []],
  ["event-type_simple-aspect", []],
  ["event-type_solar-apsis", ["body-type_luminary", "body_sun"]],
  ["event-type_solar-day", ["body-type_luminary", "body_sun"]],
  ["event-type_solar-year", ["body-type_luminary", "body_sun"]],
  ["event-type_synodic-phase", []],
  ["event-type_twilight", ["body-type_luminary", "body_sun"]],
];

/**
 * Verifies the migration that gives stored Sun and Moon events their bodies
 * against a real Postgres container.
 */
describe("stored Sun and Moon event bodies", () => {
  let database: DatabaseTestingModule;

  /** Every event's tag keys, by event name, which is its event type. */
  const links = async (): Promise<Record<string, string[]>> => {
    const rows = await database.dataSource.query<
      { keys: string[]; name: string }[]
    >(
      `select e.name, array_agg(t."key" order by t."key" collate "C") as keys from calendar_event_tags l join calendar_events e on e.id = l.calendar_event_id join tags t on t.id = l.tag_id group by e.name`,
    );

    return Object.fromEntries(rows.map(({ keys, name }) => [name, keys]));
  };

  /** Inserts an event named and linked for its type, plus `keys`. */
  const insertEvent = async (
    type: string,
    ...keys: string[]
  ): Promise<void> => {
    await database.dataSource.query(
      `with event as (insert into calendar_events (name, note, start, "end", latitude, longitude, timezone) values ($1, 'stored', '2026-01-01Z', '2026-01-02Z', 0, 0, 'UTC') returning id) insert into calendar_event_tags (calendar_event_id, tag_id) select event.id, tags.id from event, tags where tags."key" = any($2)`,
      [type, [type, ...keys]],
    );
  };

  const insertTags = async (keys: string[]): Promise<void> => {
    await database.dataSource.query(
      `insert into tags ("key", name, slug) select key, key, key from unnest($1::text[]) as key`,
      [keys],
    );
  };

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
    await undoMigrationsThrough(database, "1798600000000");
    await insertTags([
      ...EVENT_TYPES.map(([type]) => type),
      "body-type_luminary",
      "body_mars",
      "body_moon",
      "body_sun",
    ]);

    for (const [type] of EVENT_TYPES) {
      await insertEvent(
        type,
        ...(type === "event-type_direction" ? ["body_mars"] : []),
      );
    }
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  const linkedBefore = (type: string): string[] =>
    type === "event-type_direction" ? ["body_mars", type] : [type];

  const expected = Object.fromEntries(
    EVENT_TYPES.map(([type, bodies]) => [
      type,
      [...bodies, ...linkedBefore(type)].toSorted(),
    ]),
  );

  it("gives each Sun and Moon event its body and Luminary, and no other event a link", async () => {
    expect.hasAssertions();

    await runMigrationsBefore(database, "1798800000000");

    await expect(links()).resolves.toStrictEqual(expected);
  });

  it("changes nothing when run again", async () => {
    expect.hasAssertions();

    const stored = `select * from calendar_event_tags order by calendar_event_id, tag_id`;
    const before = await database.dataSource.query<unknown[]>(stored);
    await database.dataSource.query(
      `delete from migrations where "timestamp" = 1798600000000`,
    );

    await expect(runMigrationsBefore(database, "1798800000000")).resolves.toBe(
      1,
    );
    await expect(
      database.dataSource.query<unknown[]>(stored),
    ).resolves.toStrictEqual(before);
  });

  it("takes exactly those links back when reverted", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, "1798600000000");

    await expect(links()).resolves.toStrictEqual(
      Object.fromEntries(
        EVENT_TYPES.map(([type]) => [type, linkedBefore(type)]),
      ),
    );
  });

  it("fails naming a body tag its events need and lack", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `delete from tags where "key" = 'body_moon'`,
    );

    await expect(
      runMigrationsBefore(database, "1798800000000"),
    ).rejects.toThrow("no tag for: body_moon");
  });

  it("leaves a database without those events alone, whatever tags it has", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `delete from calendar_events where name <> 'event-type_direction'`,
    );
    await database.dataSource.query(
      `delete from tags where "key" in ('body_sun', 'body-type_luminary')`,
    );

    // This migration and the rename after it.
    await expect(runMigrationsBefore(database, "1798800000000")).resolves.toBe(
      2,
    );
    await expect(links()).resolves.toStrictEqual({
      "event-type_direction": ["body_mars", "event-type_direction"],
    });
  });
});
