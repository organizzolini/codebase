import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { GraphQLModule } from "@nestjs/graphql";
import { z } from "zod";

import {
  CAELUNDAS_DATABASE_ENTITIES,
  CAELUNDAS_DATABASE_MIGRATIONS,
  CAELUNDAS_PROJECT,
  CaelundasDatabaseModule,
  CaelundasDatabaseService,
  CalendarEvent,
  CalendarEventTag,
  type Tag,
} from "@codebase/caelundas-db";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { environmentSchema } from "../src/caelundas-api.constants";
import { EventsModule } from "../src/modules/events/events.module";
import { CalendarEventsModule } from "../src/modules/events/modules/calendar-events/calendar-events.module";
import { FilteringModule } from "../src/modules/filtering/filtering.module";
import { GroupPagesModule } from "../src/modules/group-pages/group-pages.module";
import { GroupingModule } from "../src/modules/grouping/grouping.module";
import { LayoutsModule } from "../src/modules/layouts/layouts.module";
import { MetricsModule } from "../src/modules/metrics/metrics.module";
import { ViewsModule } from "../src/modules/views/views.module";

import { toMoment } from "./calendar-event-rows";
import { tagRepository } from "./tags/tag-repository";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { INestApplication } from "@nestjs/common";
import type { Server } from "node:http";

/** Starting Postgres and running the migration takes longer than a test. */
export const DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** The filter that holds the events touching the days from the first to the last. */
export function dateFilter(first: string, last: string): DateFilter {
  return {
    combinator: "AND",
    groups: [],
    rules: [
      { filterOperator: "BETWEEN", path: ["date"], values: [first, last] },
    ],
  };
}

/** The filter that holds the events of March 2026, the month the seed lies in. */
export const MARCH_FILTER = dateFilter("2026-03-01", "2026-03-31");

/** The filter that holds the events of March 2026 and also meet another filter. */
export function inMarch(filter: unknown): DateFilter {
  return filter === null || filter === undefined
    ? MARCH_FILTER
    : { ...MARCH_FILTER, groups: [filter] };
}

/** Validates the body of a GraphQL response. */
const graphqlResponseSchema = z.object({
  data: z.record(z.string(), z.unknown()).nullish(),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

/** A filter group as a client sends it, its rules and groups left loose. */
export interface DateFilter {
  combinator: string;
  groups: unknown[];
  rules: unknown[];
}

/** The events API served over HTTP from a migrated, seeded test database. */
export interface EventsApplication {
  readonly database: DatabaseTestingModule;
  readonly query: (
    document: string,
    variables?: Record<string, unknown>,
  ) => Promise<GraphqlResponse>;
  readonly stop: () => Promise<void>;
}

/** The tags {@link seedFilterTags} adds, by name. */
export interface FilterTags {
  readonly aries: Tag;
  readonly aspect: Tag;
  readonly body: Tag;
  readonly direction: Tag;
  readonly full: Tag;
  readonly harmonic: Tag;
  readonly harmonic2: Tag;
  readonly harmonic6: Tag;
  readonly harmonic12: Tag;
  readonly luminary: Tag;
  readonly luminaryMoon: Tag;
  readonly major: Tag;
  readonly moon: Tag;
  readonly planet: Tag;
  readonly planetary: Tag;
  readonly sign: Tag;
  readonly simple: Tag;
  readonly taurus: Tag;
  readonly transit: Tag;
}

/** The body of a GraphQL response: data, errors, or both. */
export type GraphqlResponse = z.infer<typeof graphqlResponseSchema>;

/** One event to insert, its instants written as text. */
export interface InsertedEvent {
  readonly end: string;
  readonly name: string;
  readonly start: string;
  readonly tags: readonly Tag[];
  readonly timezone?: string;
}

/** One event of the fixture, as the entities take it. */
type SeedEvent = Required<InsertedEvent>;

/**
 * Inserts an event with its tag links through the repositories. Call
 * {@link refreshTagViews} after the last one.
 */
export async function insertCalendarEvent(
  database: DatabaseTestingModule,
  seed: InsertedEvent,
): Promise<CalendarEvent> {
  const rows = database.repository(CalendarEvent);
  const event = await rows.save(
    rows.create({
      end: toMoment(seed.end),
      latitude: "40.7128",
      longitude: "-74.0060",
      name: seed.name,
      note: `${seed.name} description`,
      start: toMoment(seed.start),
      timezone: seed.timezone ?? "America/New_York",
    }),
  );

  await tagCalendarEvent(database, event, seed.tags);

  return event;
}

/**
 * Refreshes the tag trees and tag sets the reads depend on, and rebuilds the
 * day facts the way `caelundas-cli` does, from the catalog's measure SQL.
 */
export async function refreshTagViews(
  database: DatabaseTestingModule,
): Promise<void> {
  const { dataSource } = database;

  await database.module
    .get(CaelundasDatabaseService)
    .refreshViews(dataSource.manager);
  await dataSource.query(
    `delete from filters where group_id in (select id from "groups" where slug = 'day')`,
  );
  await dataSource.query(
    `insert into filters (group_id, date)
    select g.id, e.start_local_day from calendar_events e join "groups" g on g.slug = 'day'
    group by g.id, e.start_local_day`,
  );

  const measures = await dataSource.query<
    {
      aggregate: string;
      expression: string;
      id: string;
      predicate: null | string;
    }[]
  >(
    `select id, "aggregate", expression, predicate from measures where "aggregate" is not null`,
  );

  for (const { aggregate, expression, id, predicate } of measures) {
    const input =
      predicate === null
        ? expression
        : `case when ${predicate} then ${expression} end`;

    await dataSource.query(
      `insert into calendar_event_facts (filter_id, measure_id, measurement)
      select f.id, $1::uuid, ${aggregate}(${input}) from calendar_events e
      join filters f on f.date = e.start_local_day
      join "groups" g on g.id = f.group_id and g.slug = 'day'
      group by f.id having ${aggregate}(${input}) <> 0`,
      [id],
    );
  }
}

/**
 * Seeds the fixture tags and five events, then refreshes the read model.
 * Returns the tags by name.
 */
export async function seedEvents(
  database: DatabaseTestingModule,
): Promise<Record<string, Tag>> {
  const tags = tagRepository(database.dataSource);
  const planet = await tags.save(
    tags.create({ name: "Planet", slug: "planet" }),
  );
  const mars = await tags.save(
    tags.create({ name: "Mars", parent: planet, slug: "mars" }),
  );
  const retrograde = await tags.save(
    tags.create({ name: "Retrograde", parent: mars, slug: "retrograde" }),
  );
  const aspect = await tags.save(
    tags.create({ name: "Aspect", slug: "aspect" }),
  );
  const conjunct = await tags.save(
    tags.create({ name: "Conjunct", parent: aspect, slug: "conjunct" }),
  );
  const phase = await tags.save(
    tags.create({ name: "Phase", parent: aspect, slug: "phase" }),
  );
  const forming = await tags.save(
    tags.create({ name: "Forming", parent: phase, slug: "forming" }),
  );
  const events: SeedEvent[] = [
    {
      end: "2026-03-05T05:00:00.000Z",
      name: "Mars Retrograde",
      start: "2026-03-05T03:30:00.000Z",
      tags: [retrograde],
      timezone: "America/New_York",
    },
    {
      end: "2026-03-10T12:00:00.000Z",
      name: "Moon Conjunct Mars",
      start: "2026-03-10T12:00:00.000Z",
      tags: [conjunct],
      timezone: "America/New_York",
    },
    {
      end: "2026-03-20T09:00:00.000Z",
      name: "Sun Enters Aries",
      start: "2026-03-20T09:00:00.000Z",
      tags: [],
      timezone: "America/New_York",
    },
    {
      end: "2026-03-21T00:00:00.000Z",
      name: "Equinox Watch",
      start: "2026-03-20T22:00:00.000Z",
      tags: [],
      timezone: "Europe/London",
    },
  ];

  for (const seed of events) {
    await insertCalendarEvent(database, seed);
  }

  await refreshTagViews(database);

  return { aspect, conjunct, forming, mars, phase, planet, retrograde };
}

/**
 * Adds the filter tags to the seeded fixture's events. Run {@link seedEvents} first.
 * Returns the tags by name.
 */
export async function seedFilterTags(
  database: DatabaseTestingModule,
): Promise<FilterTags> {
  const tags = tagRepository(database.dataSource);
  const planet = await tags.findOneByOrFail({ name: "Planet" });
  const aspect = await tags.findOneByOrFail({ name: "Aspect" });
  const moon = await tags.save(
    tags.create({ name: "Moon", parent: planet, slug: "moon" }),
  );
  const body = await tags.save(tags.create({ name: "Body", slug: "body" }));
  const luminary = await tags.save(
    tags.create({ name: "Luminary", parent: body, slug: "luminary" }),
  );
  const luminaryMoon = await tags.save(
    tags.create({ name: "Moon", parent: luminary, slug: "moon" }),
  );
  const simple = await tags.save(
    tags.create({ name: "Simple", parent: aspect, slug: "simple" }),
  );
  const major = await tags.save(
    tags.create({ name: "Major", parent: simple, slug: "major" }),
  );
  const sign = await tags.save(tags.create({ name: "Sign", slug: "sign" }));
  const zodiac = await tags.save(
    tags.create({ name: "Zodiac", parent: sign, slug: "zodiac" }),
  );
  const aries = await tags.save(
    tags.create({ name: "Aries", parent: zodiac, slug: "aries" }),
  );
  const taurus = await tags.save(
    tags.create({ name: "Taurus", parent: zodiac, slug: "taurus" }),
  );
  const transit = await tags.save(
    tags.create({ name: "Transit", parent: sign, slug: "transit" }),
  );
  const full = await tags.save(
    tags.create({ name: "Full", parent: transit, slug: "full" }),
  );
  const decan = await tags.save(
    tags.create({ name: "Decan", parent: transit, slug: "decan" }),
  );
  await tags.save(
    tags.create({ name: "First Decan", parent: decan, slug: "first-decan" }),
  );
  const half = await tags.save(
    tags.create({ name: "Half", parent: transit, slug: "half" }),
  );
  await tags.save(
    tags.create({ name: "First Half", parent: half, slug: "first-half" }),
  );
  const planetary = await tags.save(
    tags.create({ name: "Planetary", slug: "planetary" }),
  );
  const direction = await tags.save(
    tags.create({ name: "Direction", parent: planetary, slug: "direction" }),
  );
  const harmonic = await tags.save(
    tags.create({ name: "Harmonic", parent: aspect, slug: "harmonic" }),
  );
  const harmonic2 = await tags.save(
    tags.create({ name: "Harmonic 2", parent: harmonic, slug: "harmonic-2" }),
  );
  const harmonic6 = await tags.save(
    tags.create({ name: "Harmonic 6", parent: harmonic, slug: "harmonic-6" }),
  );
  const harmonic12 = await tags.save(
    tags.create({ name: "Harmonic 12", parent: harmonic, slug: "harmonic-12" }),
  );
  const given: [string, Tag[]][] = [
    ["Moon Conjunct Mars", [major, moon, luminaryMoon, harmonic2]],
    ["Sun Enters Aries", [full, harmonic12, aries]],
    ["Mars Retrograde", [direction, full, taurus]],
    ["Equinox Watch", [harmonic6, aries]],
  ];

  for (const [name, eventTags] of given) {
    await tagCalendarEvent(database, name, eventTags);
  }

  await refreshTagViews(database);

  return {
    aries,
    aspect,
    body,
    direction,
    full,
    harmonic,
    harmonic2,
    harmonic6,
    harmonic12,
    luminary,
    luminaryMoon,
    major,
    moon,
    planet,
    planetary,
    sign,
    simple,
    taurus,
    transit,
  };
}

/**
 * Serves `EventsModule` over Apollo and Express, against a migrated Postgres
 * container on an ephemeral port. Nothing is seeded: call {@link seedEvents}.
 */
export async function startEventsApplication(): Promise<EventsApplication> {
  const database = await startDatabaseTestingModule({
    database: CaelundasDatabaseModule,
    entities: [...CAELUNDAS_DATABASE_ENTITIES],
    imports: [
      GraphQLModule.forRoot<ApolloDriverConfig>({
        autoSchemaFile: true,
        driver: ApolloDriver,
        playground: false,
      }),
      CalendarEventsModule,
      EventsModule,
      FilteringModule,
      GroupingModule,
      GroupPagesModule,
      LayoutsModule,
      MetricsModule,
      ViewsModule,
    ],
    migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
    project: CAELUNDAS_PROJECT,
    validate: (config) => environmentSchema.parse(config),
  });

  try {
    const application =
      database.module.createNestApplication<INestApplication<Server>>();

    await application.listen(0, "127.0.0.1");
    const endpoint = `${await application.getUrl()}/graphql`;

    return {
      database,
      query: async (document, variables): Promise<GraphqlResponse> => {
        const response = await fetch(endpoint, {
          body: JSON.stringify({ query: document, variables }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        });

        return graphqlResponseSchema.parse(await response.json());
      },
      stop: async (): Promise<void> => {
        await application.close();
        await database.close();
      },
    };
  } catch (error) {
    await database.close();
    throw error;
  }
}

/** Links tags to an event, the event given or found by its name. */
export async function tagCalendarEvent(
  database: DatabaseTestingModule,
  event: CalendarEvent | string,
  tags: readonly Tag[],
): Promise<void> {
  const found =
    typeof event === "string"
      ? await database
          .repository(CalendarEvent)
          .findOneByOrFail({ name: event })
      : event;

  for (const tag of tags) {
    await database
      .repository(CalendarEventTag)
      .insert({ calendarEventId: found.id, tagId: tag.id });
  }
}
