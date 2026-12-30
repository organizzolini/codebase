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
const MIGRATION = "1798900000000";

/** The migration after it, which renames some of its attributes. */
const NEXT_MIGRATION = "1799100000000";

/** Each root's attributes before the migration, whose rank is their order. */
const FIELDS_BY_ROOT = [
  ["event", ["event-type", "event-subtype", "temporality"]],
  ["body", ["body"]],
  ["sign", ["sign-division", "sign-portion"]],
  ["aspect", ["simple-aspect", "aspect-rank", "compound-aspect"]],
  ["solar", ["year-division", "year-event", "solar-apsis"]],
  ["lunar", ["moon-phase", "lunar-apsis"]],
  ["terrestrial", ["solar-day"]],
  [
    "planetary",
    ["direction", "station", "synodic-cycle", "synodic-stage", "synodic-phase"],
  ],
  ["eclipse", ["eclipse", "eclipse-type", "eclipse-frame"]],
] as const;

/** Each event's values before the migration, then after it. */
const EVENTS = [
  [
    "decan transit",
    "event-type_sign event-subtype_sign-transit sign-division_decans sign-portion_first-decan",
    "event-type_sign sign-portion_first-decan",
  ],
  [
    "major aspect",
    "event-type_aspect event-subtype_simple-aspect simple-aspect_trine aspect-rank_major",
    "event-type_aspect simple-aspect_trine aspect-type_major",
  ],
  [
    "compound aspect",
    "event-type_aspect event-subtype_compound-aspect compound-aspect_yod",
    "event-type_aspect compound-aspect_yod aspect-type_compound",
  ],
  [
    "cross-quarter day",
    "event-type_solar event-subtype_solar-year year-event_beltane year-division_eighths",
    "event-type_solar year-event_beltane year-division_eighths",
  ],
  [
    "wheel span",
    "event-type_solar event-subtype_solar-year year-event_ostara-to-beltane year-division_wheel-eighths",
    "event-type_solar year-event_ostara-to-beltane year-division_eighths",
  ],
  [
    "hexadecan",
    "event-type_solar event-subtype_solar-year year-event_first-hexadecan year-division_hexadecans",
    "event-type_solar year-event_first-hexadecan year-division_sixteenths",
  ],
  [
    "interval",
    "event-type_solar event-subtype_solar-year year-event_pre-beltane year-division_wheel-sixteenths",
    "event-type_solar year-event_pre-beltane year-division_sixteenths",
  ],
  [
    "solar apsis",
    "event-type_solar event-subtype_solar-apsis solar-apsis_aphelion",
    "event-type_solar solar-apsides_aphelion",
  ],
  [
    "lunar phase",
    "event-type_lunar event-subtype_lunar-phase moon-phase_full",
    "event-type_lunar lunar-phase_full",
  ],
  [
    "lunar apsis",
    "event-type_lunar event-subtype_lunar-apsis lunar-apsis_apogee",
    "event-type_lunar lunar-apsides_apogee",
  ],
  [
    "daylight",
    "event-type_terrestrial event-subtype_solar-day solar-day_daylight",
    "event-type_terrestrial solar-day_daylight",
  ],
  [
    "retrograde span",
    "event-type_planetary event-subtype_direction direction_retrograde temporality_progressive",
    "event-type_planetary direction_retrograde temporality_progressive",
  ],
  [
    "station",
    "event-type_planetary event-subtype_direction station_stations-retrograde temporality_boundary",
    "event-type_planetary direction_retrograde temporality_boundary",
  ],
  [
    "synodic phase",
    "event-type_planetary event-subtype_synodic-phase body_venus synodic-cycle_venusian synodic-stage_rise-and-set synodic-phase_morning-rise",
    "event-type_planetary body_venus synodic-phase_morning-rise",
  ],
  [
    "annular eclipse",
    "event-type_eclipse event-subtype_eclipse eclipse_solar-eclipse eclipse-type_annular eclipse-frame_geocentric",
    "event-type_eclipse eclipse-type_annular-solar eclipse-viewpoint_geocentric",
  ],
  [
    "partial lunar eclipse",
    "event-type_eclipse event-subtype_eclipse eclipse_lunar-eclipse eclipse-type_partial",
    "event-type_eclipse eclipse-type_partial-lunar",
  ],
] as const;

/** The heading of each year event the migration moves. */
const SECTIONS: Readonly<Record<string, string>> = {
  "year-event_beltane": "Eighths",
  "year-event_first-hexadecan": "Hexadecans",
  "year-event_ostara-to-beltane": "Wheel Eighths",
  "year-event_pre-beltane": "Wheel Sixteenths",
};

/**
 * Verifies the migration that says each thing about an event once, both ways,
 * against a real Postgres container.
 */
describe("the merged attributes", () => {
  let database: DatabaseTestingModule;

  /** Every row of a select, one string of its values each. */
  const lines = async (select: string): Promise<string[]> => {
    const found = await database.dataSource.query<{ line: string }[]>(select);
    return found.map(({ line }) => line);
  };

  /** Saves an attribute beneath its parent, or as a root. */
  const addAttribute = async (
    key: string,
    parentKey: null | string,
    rank: number,
  ): Promise<void> => {
    const slug = key.slice(key.indexOf("_") + 1);
    const isField = parentKey?.startsWith("root_") ?? false;
    await database.dataSource.query(
      `with added as (insert into attributes ("key", name, slug, section, rank, is_default_group, is_selectable, is_sortable) values ($1, $2, $2, $3, $4, false, $5, $5) returning id) insert into attribute_edges (source_node, target_node) select p.id, added.id from attributes p, added where p."key" = $6`,
      [key, slug, SECTIONS[key] ?? null, rank, isField, parentKey],
    );
  };

  /** Saves an event linked to each of the keys. */
  const addEvent = async (name: string, keys: string): Promise<void> => {
    await database.dataSource.query(
      `with event as (insert into calendar_events (name, note, start, "end", latitude, longitude, timezone) values ($1, '', '2026-01-01Z', '2026-01-02Z', 0, 0, 'UTC') returning id) insert into calendar_event_attributes (calendar_event_id, attribute_id) select event.id, a.id from event, attributes a where a."key" = any($2)`,
      [name, keys.split(" ")],
    );
  };

  /** Each event with its values, sorted. */
  const eventLines = async (): Promise<string[]> =>
    lines(
      `select e.name || ': ' || string_agg(a."key", ' ' order by a."key" collate "C") as line from calendar_events e join calendar_event_attributes l on l.calendar_event_id = e.id join attributes a on a.id = l.attribute_id group by e.id, e.name order by e.name collate "C"`,
    );

  /** Each attribute's place, by key. */
  const placeLines = async (): Promise<string[]> =>
    lines(
      `select concat_ws(' ', p."key", a."key", a.is_selectable, coalesce(a.section, '-')) as line from attributes a left join attribute_edges e on e.target_node = a.id left join attributes p on p.id = e.source_node order by a."key" collate "C"`,
    );

  /** The events as `eventLines` gives them, by the values at `place`. */
  const expected = (place: 1 | 2): string[] =>
    EVENTS.map(
      (event) => `${event[0]}: ${event[place].split(" ").toSorted().join(" ")}`,
    ).toSorted();

  let oldPlaces: string[];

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
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("stores no attribute on a database that has none", async () => {
    expect.hasAssertions();

    await runMigrationsBefore(database, NEXT_MIGRATION);

    await expect(placeLines()).resolves.toStrictEqual([]);

    await undoMigrationsThrough(database, MIGRATION);

    await expect(placeLines()).resolves.toStrictEqual([]);
  });

  it("fails counting the events it cannot type", async () => {
    expect.hasAssertions();

    let rank = 0;
    for (const [root, fields] of FIELDS_BY_ROOT) {
      await addAttribute(`root_${root}`, null, 1);
      for (const field of fields) {
        rank += 1;
        await addAttribute(field, `root_${root}`, rank);
      }
    }
    const values = new Set(EVENTS.flatMap(([, before]) => before.split(" ")));
    for (const value of values) {
      await addAttribute(value, value.slice(0, value.indexOf("_")), 1);
    }
    for (const [name, before] of EVENTS) {
      await addEvent(name, before);
    }
    await addEvent("untyped", "body_venus");
    await addEvent("bare eclipse", "event-type_eclipse eclipse_solar-eclipse");

    await expect(runMigrationsBefore(database, NEXT_MIGRATION)).rejects.toThrow(
      "1 events have not one event type and 1 eclipses not one eclipse type",
    );

    await database.dataSource.query(
      "delete from calendar_events where name in ('untyped', 'bare eclipse')",
    );
  });

  it("keeps every event, saying each thing about it once", async () => {
    expect.hasAssertions();

    oldPlaces = await placeLines();

    await expect(eventLines()).resolves.toStrictEqual(expected(1));

    await runMigrationsBefore(database, NEXT_MIGRATION);

    await expect(eventLines()).resolves.toStrictEqual(expected(2));
  });

  it("leaves each attribute under its root in rank order, with its heading", async () => {
    expect.hasAssertions();

    await expect(
      lines(
        `select a."key" as line from attributes a join attribute_edges e on e.target_node = a.id join attributes r on r.id = e.source_node and starts_with(r."key", 'root_') order by a.rank`,
      ),
    ).resolves.toStrictEqual([
      "event-type",
      "temporality",
      "body",
      "sign-portion",
      "simple-aspect",
      "aspect-type",
      "compound-aspect",
      "year-division",
      "year-event",
      "solar-apsides",
      "lunar-phase",
      "lunar-apsides",
      "solar-day",
      "direction",
      "synodic-phase",
      "eclipse-type",
      "eclipse-viewpoint",
    ]);
    await expect(
      lines(
        `select "key" || ' ' || section as line from attributes where section is not null order by "key" collate "C"`,
      ),
    ).resolves.toStrictEqual([
      "eclipse-type_annular-solar Solar",
      "eclipse-type_hybrid-solar Solar",
      "eclipse-type_partial-lunar Lunar",
      "eclipse-type_partial-solar Solar",
      "eclipse-type_penumbral-lunar Lunar",
      "eclipse-type_total-lunar Lunar",
      "eclipse-type_total-solar Solar",
      "year-event_beltane Eighths",
      "year-event_first-hexadecan Sixteenths",
      "year-event_ostara-to-beltane Eighths",
      "year-event_pre-beltane Sixteenths",
    ]);
  });

  it("restores the events and their old attributes when reverted", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, MIGRATION);

    await expect(eventLines()).resolves.toStrictEqual(expected(1));
    await expect(placeLines()).resolves.toStrictEqual(
      expect.arrayContaining(oldPlaces),
    );
  });
});
