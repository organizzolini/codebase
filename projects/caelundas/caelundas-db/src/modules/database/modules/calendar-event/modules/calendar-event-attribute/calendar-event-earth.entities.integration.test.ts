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

/** The migration under test, and a stamp after it. */
const MIGRATION = "1799000000000";
const AFTER_MIGRATION = "1799000000001";

/** What each event the Earth takes part in gains. */
const EARTH = ["body-type_planet", "body_earth"];

/** Each event, its stored attributes, and what the migration adds. */
const EVENTS: [string, string[], string[]][] = [
  ["eclipse", ["event-type_eclipse", "body_sun"], EARTH],
  ["ingress", ["event-type_sign", "body-type_planet", "body_mars"], []],
  ["perigee", ["event-type_lunar", "lunar-apsides_perigee"], EARTH],
  ["phase", ["event-type_lunar", "lunar-phase_full"], []],
  ["solstice", ["event-type_solar", "body_sun"], EARTH],
  ["sunrise", ["event-type_terrestrial", "body_sun"], EARTH],
  ["trine", ["event-type_aspect", "body_sun"], []],
];

/** The bodies stored before the Earth, in rank order. */
const BODIES = ["sun", "moon", "mercury", "venus", "mars", "jupiter"];

/**
 * Verifies the migration that gives stored events the Earth, both ways,
 * against a real Postgres container.
 */
describe("the Earth of stored events", () => {
  let database: DatabaseTestingModule;

  /** Every row of a select, one string of its values each. */
  const lines = async (select: string): Promise<string[]> => {
    const found = await database.dataSource.query<{ line: string }[]>(select);
    return found.map(({ line }) => line);
  };

  /** Each event with its attributes, sorted. */
  const eventLines = async (): Promise<string[]> =>
    lines(
      `select e.name || ': ' || string_agg(a."key", ' ' order by a."key" collate "C") as line from calendar_events e join calendar_event_attributes l on l.calendar_event_id = e.id join attributes a on a.id = l.attribute_id group by e.id, e.name order by e.name collate "C"`,
    );

  /** The bodies under Body, in rank order. */
  const bodyLines = async (): Promise<string[]> =>
    lines(
      `select a.rank || ' ' || a."key" as line from attributes a join attribute_trees t on t.descendant_id = a.id join attributes p on p.id = t.ancestor_id where p."key" = 'body' and a."key" <> 'body' order by a.rank`,
    );

  /** Saves an attribute, beneath its parent when it has one. */
  const addAttribute = async (
    key: string,
    parent: null | string = null,
    rank = 1,
  ): Promise<void> => {
    await database.dataSource.query(
      `with added as (insert into attributes ("key", name, slug, rank) values ($1, $1, $1, $2) returning id) insert into attribute_edges (source_node, target_node) select p.id, added.id from attributes p, added where p."key" = $3`,
      [key, rank, parent],
    );
  };

  const expected = (isLinked: boolean): string[] =>
    EVENTS.map(
      ([name, stored, added]) =>
        `${name}: ${[...stored, ...(isLinked ? added : [])].toSorted().join(" ")}`,
    );

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
    await undoMigrationsThrough(database, MIGRATION);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("stores nothing on a database with no attributes", async () => {
    expect.hasAssertions();

    await runMigrationsBefore(database, AFTER_MIGRATION);

    await expect(
      lines(`select "key" as line from attributes`),
    ).resolves.toStrictEqual([]);

    await undoMigrationsThrough(database, MIGRATION);
  });

  it("fails naming an attribute its events need and lack", async () => {
    expect.hasAssertions();

    await addAttribute("body");
    for (const [index, body] of BODIES.entries()) {
      await addAttribute(`body_${body}`, "body", index + 1);
    }
    const others = new Set(
      EVENTS.flatMap(([, stored]) => stored).filter(
        (key) => !key.startsWith("body"),
      ),
    );
    for (const key of others) await addAttribute(key);
    for (const [name, stored] of EVENTS) {
      await database.dataSource.query(
        `with event as (insert into calendar_events (name, note, start, "end", latitude, longitude, timezone) values ($1, '', '2026-01-01Z', '2026-01-02Z', 0, 0, 'UTC') returning id) insert into calendar_event_attributes (calendar_event_id, attribute_id) select event.id, a.id from event, attributes a where a."key" = any($2)`,
        [name, stored],
      );
    }

    await expect(
      runMigrationsBefore(database, AFTER_MIGRATION),
    ).rejects.toThrow("no attribute for: body-type_planet");
  });

  it("links the events the Earth takes part in, and no other", async () => {
    expect.hasAssertions();

    await addAttribute("body-type_planet");
    await database.dataSource.query(
      `insert into calendar_event_attributes (calendar_event_id, attribute_id) select e.id, a.id from calendar_events e, attributes a where e.name = 'ingress' and a."key" = 'body-type_planet'`,
    );

    await expect(eventLines()).resolves.toStrictEqual(expected(false));

    await runMigrationsBefore(database, AFTER_MIGRATION);

    await expect(eventLines()).resolves.toStrictEqual(expected(true));
  });

  it("ranks the Earth between Venus and Mars", async () => {
    expect.hasAssertions();

    await expect(bodyLines()).resolves.toStrictEqual([
      "1 body_sun",
      "2 body_moon",
      "3 body_mercury",
      "4 body_venus",
      "5 body_earth",
      "6 body_mars",
      "7 body_jupiter",
    ]);
  });

  it("changes nothing when run again", async () => {
    expect.hasAssertions();

    await database.dataSource.query(
      `delete from migrations where "timestamp" = $1`,
      [MIGRATION],
    );
    const bodies = await bodyLines();

    await expect(runMigrationsBefore(database, AFTER_MIGRATION)).resolves.toBe(
      1,
    );
    await expect(eventLines()).resolves.toStrictEqual(expected(true));
    await expect(bodyLines()).resolves.toStrictEqual(bodies);
  });

  it("takes the Earth back when reverted", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, MIGRATION);

    await expect(eventLines()).resolves.toStrictEqual(expected(false));
    await expect(bodyLines()).resolves.toStrictEqual(
      BODIES.map((body, index) => `${String(index + 1)} body_${body}`),
    );
  });
});
