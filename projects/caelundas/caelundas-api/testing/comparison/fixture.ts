import {
  insertCalendarEvent,
  refreshTagViews,
  seedEvents,
  seedFilterTags,
} from "../events-application";
import { tagRepository } from "../tags/tag-repository";

import type { Tag } from "@codebase/caelundas-db";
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

/** Lengths in seconds: none, odd seconds, and every duration bucket. */
const LENGTHS = [
  0, 0, 90, 599, 3600, 5415, 86_400, 100_000, 700_000, 1_000_000, 3_000_000,
];

/**
 * The tags and events the comparison reads: the e2e fixtures, a progressive
 * tag, a tag beneath two parents, and generated events over a century.
 */
export async function seedComparison(
  database: DatabaseTestingModule,
): Promise<Record<string, Tag>> {
  const base = await seedEvents(database);
  const filters = await seedFilterTags(database);
  const tags = tagRepository(database.dataSource);
  // Neither menu offers it; a filter on it is answered all the same.
  await database.dataSource.query(
    `update tags set is_filterable = false, is_groupable = false where id = $1`,
    [filters.direction.id],
  );
  const temporality = await tags.save(
    tags.create({ name: "Temporality", slug: "temporality" }),
  );
  const progressive = await tags.save(
    tags.create({
      name: "Progressive",
      parent: temporality,
      slug: "progressive",
    }),
  );
  const exact = await tags.save(
    tags.create({ name: "Exact", parent: progressive, slug: "exact" }),
  );
  const shared = await tags.save(
    tags.create({
      name: "Shared",
      parents: [filters.planet, filters.body],
      slug: "shared",
    }),
  );
  const pool: Tag[] = [
    ...Object.values<Tag>({ ...filters }),
    base["retrograde"],
    base["conjunct"],
    base["forming"],
    progressive,
    exact,
    shared,
  ].filter((tag): tag is Tag => tag !== undefined);
  const random = createRandom();

  for (let order = 0; order < GENERATED_EVENTS; order += 1) {
    const start = startOf(random, order);
    const length = LENGTHS[random(LENGTHS.length)] ?? 0;
    const carried = new Set<Tag>();

    for (let count = random(5); count > 0; count -= 1) {
      const tag = pool[random(pool.length)];

      if (tag !== undefined) {
        carried.add(tag);
      }
    }

    await insertCalendarEvent(database, {
      end: new Date(start + length * 1000).toISOString(),
      name: NAMES[random(NAMES.length)] ?? "Zenith",
      start: new Date(start).toISOString(),
      tags: [...carried],
      timezone: ZONES[random(ZONES.length)] ?? "UTC",
    });
  }

  // Apart from the rest, on a day of 2100: one event wholly inside another.
  for (const [start, end] of [
    ["2100-01-01T12:00:00.000Z", "2100-01-01T22:00:00.000Z"],
    ["2100-01-01T13:00:00.000Z", "2100-01-01T14:00:00.000Z"],
  ] as const) {
    await insertCalendarEvent(database, {
      end,
      name: "Nested",
      start,
      tags: [],
      timezone: "UTC",
    });
  }

  await refreshTagViews(database);

  return { ...base, ...filters, exact, progressive, shared };
}

/** An event on a day of 2101 whose one tag sits beneath two parents of a root. */
export async function seedDiamond(
  database: DatabaseTestingModule,
): Promise<void> {
  const tags = tagRepository(database.dataSource);
  const diamond = await tags.save(
    tags.create({ name: "Diamond", slug: "diamond" }),
  );
  const [left, right] = await Promise.all(
    ["left", "right"].map(async (slug) =>
      tags.save(tags.create({ name: slug, parent: diamond, slug })),
    ),
  );

  if (left === undefined || right === undefined) {
    throw new Error("The diamond needs both sides");
  }

  const point = await tags.save(
    tags.create({ name: "Point", parents: [left, right], slug: "point" }),
  );

  await insertCalendarEvent(database, {
    end: "2101-01-01T13:00:00.000Z",
    name: "Diamond",
    start: "2101-01-01T12:00:00.000Z",
    tags: [point],
    timezone: "UTC",
  });
  await refreshTagViews(database);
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
 * beneath both Planet and Aspect, and ones beneath neither.
 */
export async function seedDays(
  database: DatabaseTestingModule,
  tags: Readonly<Record<string, Tag>>,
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
      end: `${last}T18:00:00.000Z`,
      name: `Days ${String(order)}`,
      start: `${first}T12:00:00.000Z`,
      tags: names.flatMap((name) => tags[name] ?? []),
      timezone: "America/New_York",
    });
  }

  await refreshTagViews(database);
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
