import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  runMigrationsBefore,
  undoMigrationsThrough,
} from "../../../../../testing/undo-migrations";
import {
  CAELUNDAS_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

// 🧪 Tests

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The migration under test. */
const MIGRATION = "1799100000000";

/** The migration after it, which stays pending. */
const NEXT_MIGRATION = "1799200000000";

/** Each attribute's key, name and slug before the migration, then after it. */
const ATTRIBUTES = [
  [
    "body-class_lunar | Lunar | lunar",
    "body-class_lunar-point | Lunar Point | lunar-point",
  ],
  [
    "body_cmb-dipole-apex | Cmb Dipole Apex | cmb-dipole-apex",
    "body_cmb-dipole-apex | CMB Dipole Apex | cmb-dipole-apex",
  ],
  ["event-type_lunar | Lunar | lunar", "event-type_lunar | Lunar | lunar"],
  [
    "lunar-phase_full | Full | full",
    "lunar-phase_full-moon | Full Moon | full-moon",
  ],
  ["lunar-phase_new | New | new", "lunar-phase_new-moon | New Moon | new-moon"],
  [
    "sign-portion_whole | Whole | whole",
    "sign-portion_whole-sign | Whole Sign | whole-sign",
  ],
  [
    "simple-aspect_conjunct | Conjunct | conjunct",
    "simple-aspect_conjunction | Conjunction | conjunction",
  ],
  [
    "simple-aspect_opposite | Opposite | opposite",
    "simple-aspect_opposition | Opposition | opposition",
  ],
] as const;

/** Each event's name, note and attribute before the migration, then after. */
const EVENTS = [
  [
    "Mars Conjunct Cmb Dipole Apex | Mars meets the Cmb Dipole Apex | simple-aspect_conjunct",
    "Mars Conjunct CMB Dipole Apex | Mars meets the CMB Dipole Apex | simple-aspect_conjunction",
  ],
  [
    "Moon Conjunct Mars | Moon meets Mars | simple-aspect_conjunct",
    "Moon Conjunct Mars | Moon meets Mars | simple-aspect_conjunction",
  ],
] as const;

/**
 * Verifies the migration that names attributes so each reads on its own, both
 * ways, against a real Postgres container.
 */
describe("the renamed attributes", () => {
  let database: DatabaseTestingModule;

  /** Every row of a select, one string of its values each. */
  const lines = async (select: string): Promise<string[]> => {
    const found = await database.dataSource.query<{ line: string }[]>(select);
    return found.map(({ line }) => line);
  };

  /** Each attribute's key, name and slug, but the fields'. */
  const attributeLines = async (): Promise<string[]> =>
    lines(
      `select concat_ws(' | ', "key", name, slug) as line from attributes where strpos("key", '_') > 0 order by "key" collate "C"`,
    );

  /** Each event's name, note and attribute. */
  const eventLines = async (): Promise<string[]> =>
    lines(
      `select concat_ws(' | ', e.name, e.note, a."key") as line from calendar_events e join calendar_event_attributes l on l.calendar_event_id = e.id join attributes a on a.id = l.attribute_id order by e.name collate "C"`,
    );

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
    await undoMigrationsThrough(database, MIGRATION);

    // A name repeats only under different fields.
    for (const field of new Set(
      ATTRIBUTES.map(([before]) => before.slice(0, before.indexOf("_"))),
    )) {
      await database.dataSource.query(
        `insert into attributes ("key", name, slug, rank) values ($1, $1, $1, 1)`,
        [field],
      );
    }

    for (const [before] of ATTRIBUTES) {
      await database.dataSource.query(
        `with added as (insert into attributes ("key", name, slug, rank) values ($1, $2, $3, 1) returning id) insert into attribute_edges (source_node, target_node) select f.id, added.id from attributes f, added where f."key" = split_part($1, '_', 1)`,
        before.split(" | "),
      );
    }

    for (const [before] of EVENTS) {
      await database.dataSource.query(
        `with event as (insert into calendar_events (name, note, start, "end", latitude, longitude, timezone) values ($1, $2, '2026-01-01Z', '2026-01-02Z', 0, 0, 'UTC') returning id) insert into calendar_event_attributes (calendar_event_id, attribute_id) select event.id, a.id from event, attributes a where a."key" = $3`,
        before.split(" | "),
      );
    }
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("renames each attribute and keeps its events", async () => {
    expect.hasAssertions();

    await runMigrationsBefore(database, NEXT_MIGRATION);

    await expect(attributeLines()).resolves.toStrictEqual(
      ATTRIBUTES.map(([, after]) => after).toSorted(),
    );
    await expect(eventLines()).resolves.toStrictEqual(
      EVENTS.map(([, after]) => after),
    );
  });

  it("restores the old names when reverted", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, MIGRATION);

    await expect(attributeLines()).resolves.toStrictEqual(
      ATTRIBUTES.map(([before]) => before),
    );
    await expect(eventLines()).resolves.toStrictEqual(
      EVENTS.map(([before]) => before),
    );
  });
});
