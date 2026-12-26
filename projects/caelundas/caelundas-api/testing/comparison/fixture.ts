import { attributeRepository } from "../attributes/attribute-repository";
import {
  insertCalendarEvent,
  refreshAttributeViews,
  seedEvents,
  seedFilterAttributes,
} from "../events-application";

import type { Attribute } from "@codebase/caelundas-db";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** How many generated events the fixture adds. */
const GENERATED_EVENTS = 240;

/** Zones the events are written in, DST and half-hour ones among them. */
const ZONES = [
  "America/New_York",
  "Europe/London",
  "Asia/Kolkata",
  "Australia/Lord_Howe",
];

/** Names, with digits and cases that only a collator orders. */
const NAMES = [
  "Harmonic 2 Watch",
  "Harmonic 10 Watch",
  "harmonic 9 watch",
  "Éclipse",
  "Eclipse",
  "eclipse",
  "Moon Conjunct Mars",
  "Zenith",
  "apogee",
  "Perigee",
];

/** Lengths in seconds: none, odd seconds, and up to months. */
const LENGTHS = [
  0, 0, 90, 599, 3600, 5415, 86_400, 100_000, 700_000, 1_000_000, 3_000_000,
];

/**
 * The attributes and events the comparison reads: the e2e fixtures, a progressive
 * attribute, and generated events over a century.
 */
export async function seedComparison(
  database: DatabaseTestingModule,
): Promise<Record<string, Attribute>> {
  const base = await seedEvents(database);
  const filters = await seedFilterAttributes(database);
  const attributes = attributeRepository(database.dataSource);
  // Neither menu offers it; a filter on it is answered all the same.
  await database.dataSource.query(
    `update attributes set is_filterable = false, is_groupable = false where id = $1`,
    [base["direction"]?.id],
  );
  const temporality = await attributes.save(
    attributes.create({ name: "Temporality", slug: "temporality" }),
  );
  const progressive = await attributes.save(
    attributes.create({
      name: "Progressive",
      parent: temporality,
      slug: "progressive",
    }),
  );
  const pool: Attribute[] = [
    ...Object.values<Attribute>({ ...filters }),
    base["retrograde"],
    base["conjunct"],
    base["forming"],
    progressive,
  ].filter((attribute): attribute is Attribute => attribute !== undefined);
  const random = createRandom();

  for (let order = 0; order < GENERATED_EVENTS; order += 1) {
    const start = startOf(random, order);
    const length = LENGTHS[random(LENGTHS.length)] ?? 0;
    const carried = new Set<Attribute>();

    for (let count = random(5); count > 0; count -= 1) {
      const attribute = pool[random(pool.length)];

      if (attribute !== undefined) {
        carried.add(attribute);
      }
    }

    await insertCalendarEvent(database, {
      attributes: [...carried],
      end: new Date(start + length * 1000).toISOString(),
      name: NAMES[random(NAMES.length)] ?? "Zenith",
      start: new Date(start).toISOString(),
      timezone: ZONES[random(ZONES.length)] ?? "UTC",
    });
  }

  // Apart from the rest, on a day of 2100: one event wholly inside another.
  for (const [start, end] of [
    ["2100-01-01T12:00:00.000Z", "2100-01-01T22:00:00.000Z"],
    ["2100-01-01T13:00:00.000Z", "2100-01-01T14:00:00.000Z"],
  ] as const) {
    await insertCalendarEvent(database, {
      attributes: [],
      end,
      name: "Nested",
      start,
      timezone: "UTC",
    });
  }

  await refreshAttributeViews(database);

  return { ...base, ...filters, progressive };
}

/** A repeatable pseudo-random whole number below `limit`. */
function createRandom(): (limit: number) => number {
  let state = 20_260_101;

  return (limit) => {
    state = (state * 48_271) % 2_147_483_647;

    return state % limit;
  };
}

/**
 * Years across a century the other starts fall in, few so their partitions
 * stay few: a file a year per scan outgrows the session's memory cap.
 */
const SPREAD_YEARS = [1950, 1969, 1999, 2030, 2049];

/**
 * Events of March 2102: multi-day ones, some crossing the month's edges, one
 * with both a Body and a Simple Aspect, and ones with neither.
 */
export async function seedDays(
  database: DatabaseTestingModule,
  attributes: Readonly<Record<string, Attribute>>,
): Promise<void> {
  const events: [string, string, string[]][] = [
    ["2102-03-02", "2102-03-05", ["retrograde"]],
    ["2102-02-25", "2102-03-02", ["moon", "conjunct"]],
    ["2102-03-30", "2102-04-03", ["conjunct"]],
    ["2102-03-02", "2102-03-02", ["moon"]],
    ["2102-03-02", "2102-03-02", []],
    ["2102-02-01", "2102-05-01", []],
    ["2102-04-02", "2102-04-03", ["retrograde"]],
  ];

  for (const [order, [first, last, names]] of events.entries()) {
    await insertCalendarEvent(database, {
      attributes: names.flatMap((name) => attributes[name] ?? []),
      end: `${last}T18:00:00.000Z`,
      name: `Days ${String(order)}`,
      start: `${first}T12:00:00.000Z`,
      timezone: "America/New_York",
    });
  }

  await refreshAttributeViews(database);
}

/** Starts clustered in 2026, the rest spread over a century. */
function startOf(random: (limit: number) => number, order: number): number {
  const year =
    order % 2 === 0
      ? 2026
      : (SPREAD_YEARS[random(SPREAD_YEARS.length)] ?? 1950);

  return (
    Date.UTC(year, 0, 1) +
    random(365) * 86_400_000 +
    random(86_400) * 1000 +
    random(3) * 250
  );
}
