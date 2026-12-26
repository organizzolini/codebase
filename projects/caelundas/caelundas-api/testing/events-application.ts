import { ApolloDriver, type ApolloDriverConfig } from "@nestjs/apollo";
import { GraphQLModule } from "@nestjs/graphql";
import { z } from "zod";

import {
  type Attribute,
  CAELUNDAS_DATABASE_ENTITIES,
  CAELUNDAS_DATABASE_MIGRATIONS,
  CAELUNDAS_PROJECT,
  CaelundasDatabaseModule,
  CaelundasDatabaseService,
  CalendarEvent,
  CalendarEventAttribute,
} from "@codebase/caelundas-db";
import {
  pauseCronJob,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import { environmentSchema } from "../src/caelundas-api.constants";
import { EventsModule } from "../src/modules/events/events.module";
import { CalendarEventsModule } from "../src/modules/events/modules/calendar-events/calendar-events.module";
import { GroupingModule } from "../src/modules/events/modules/grouping/grouping.module";
import { FilteringModule } from "../src/modules/filtering/filtering.module";
import { MetricsModule } from "../src/modules/metrics/metrics.module";

import { toMoment } from "./calendar-event-rows";
import { attributeRepository } from "./tags/attribute-repository";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { INestApplication } from "@nestjs/common";
import type { Server } from "node:http";

/** Starting Postgres and running the migration takes longer than a test. */
export const DATABASE_TIMEOUT_MILLISECONDS = 120_000;

/** The pg_cron job that copies the test database's rows every minute. */
const ANALYTICAL_INGEST_JOB =
  "ingest_analytical_data/caelundas_testing/caelundas";

/** Validates the body of a GraphQL response. */
const graphqlResponseSchema = z.object({
  data: z.record(z.string(), z.unknown()).nullish(),
  errors: z.array(z.object({ message: z.string() })).optional(),
});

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
  readonly aries: Attribute;
  readonly aspectRank: Attribute;
  readonly bodyType: Attribute;
  readonly harmonic: Attribute;
  readonly harmonic2: Attribute;
  readonly harmonic6: Attribute;
  readonly harmonic12: Attribute;
  readonly luminary: Attribute;
  readonly major: Attribute;
  readonly moon: Attribute;
  readonly planet: Attribute;
  readonly sign: Attribute;
  readonly signPortion: Attribute;
  readonly taurus: Attribute;
  readonly whole: Attribute;
}

/** The body of a GraphQL response: data, errors, or both. */
export type GraphqlResponse = z.infer<typeof graphqlResponseSchema>;

/** One event to insert, its instants written as text. */
export interface InsertedEvent {
  readonly end: string;
  readonly name: string;
  readonly start: string;
  readonly tags: readonly Attribute[];
  readonly timezone?: string;
}

/** One event of the fixture, as the entities take it. */
type SeedEvent = Required<InsertedEvent>;

/**
 * Copies the transactional rows into the analytical tables. A pooled backend
 * that ingested before can hold DuckLake's inlined data as it was and lose the
 * commit, which a second try reads afresh; pg_cron's backends are always new.
 */
export async function ingestAnalyticalData(
  database: DatabaseTestingModule,
): Promise<void> {
  const ingest = async (): Promise<void> => {
    await database.dataSource.query(
      `call caelundas_analytical.ingest_analytical_data('caelundas', array['calendar_events', 'calendar_event_attributes', 'attributes', 'attribute_edges', 'attribute_trees'])`,
    );
  };

  try {
    await ingest();
  } catch (error) {
    if (!String(error).includes("Transaction conflict")) {
      throw error;
    }

    await ingest();
  }
}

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
 * Refreshes the tag trees the reads depend on, then copies the rows into the
 * analytical tables the reads query.
 */
export async function refreshTagViews(
  database: DatabaseTestingModule,
): Promise<void> {
  await database.module
    .get(CaelundasDatabaseService)
    .refreshViews(database.dataSource.manager);
  await ingestAnalyticalData(database);
}

/**
 * Seeds the fixture tags and five events, then refreshes the tag trees.
 * Returns the tags by name.
 */
export async function seedEvents(
  database: DatabaseTestingModule,
): Promise<Record<string, Attribute>> {
  const { field, value } = tagSaver(database);
  const body = await field("Body", "body");
  const mars = await value(body, "Mars", "mars");
  const direction = await field("Direction", "direction");
  const retrograde = await value(direction, "Retrograde", "retrograde");
  const simpleAspect = await field("Simple Aspect", "simple-aspect");
  const conjunct = await value(simpleAspect, "Conjunct", "conjunct");
  const aspectStage = await field("Aspect Stage", "aspect-stage");
  const forming = await value(aspectStage, "Forming", "forming");
  const events: SeedEvent[] = [
    {
      end: "2026-03-05T05:00:00.000Z",
      name: "Mars Retrograde",
      start: "2026-03-05T03:30:00.000Z",
      tags: [mars, retrograde],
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

  return {
    aspectStage,
    body,
    conjunct,
    direction,
    forming,
    mars,
    retrograde,
    simpleAspect,
  };
}

/**
 * Adds the filter tags to the seeded fixture's events. Run {@link seedEvents} first.
 * Returns the tags by name.
 */
export async function seedFilterTags(
  database: DatabaseTestingModule,
): Promise<FilterTags> {
  const tags = attributeRepository(database.dataSource);
  const { field, value } = tagSaver(database);
  const body = await tags.findOneByOrFail({ key: "body" });
  const mars = await tags.findOneByOrFail({ key: "body_mars" });
  const moon = await value(body, "Moon", "moon");
  const bodyType = await field("Body Type", "body-type");
  const luminary = await value(bodyType, "Luminary", "luminary");
  const planet = await value(bodyType, "Planet", "planet");
  const aspectRank = await field("Aspect Rank", "aspect-rank");
  const major = await value(aspectRank, "Major", "major");
  const sign = await field("Sign", "sign");
  const aries = await value(sign, "Aries", "aries");
  const taurus = await value(sign, "Taurus", "taurus");
  const signPortion = await field("Sign Portion", "sign-portion");
  const whole = await value(signPortion, "Whole", "whole");
  await value(signPortion, "First Decan", "first-decan");
  await value(signPortion, "First Half", "first-half");
  const harmonic = await field("Harmonic", "harmonic");
  const harmonic2 = await value(harmonic, "Harmonic 2", "harmonic-2");
  const harmonic6 = await value(harmonic, "Harmonic 6", "harmonic-6");
  const harmonic12 = await value(harmonic, "Harmonic 12", "harmonic-12");
  // Two fields whose values share a name.
  for (const [name, slug] of [
    ["Lunar Apsis", "lunar-apsis"],
    ["Solar Apsis", "solar-apsis"],
  ] as const) {
    await value(await field(name, slug), "Advancing", "advancing");
  }

  const given: [string, Attribute[]][] = [
    ["Moon Conjunct Mars", [major, mars, moon, luminary, planet, harmonic2]],
    ["Sun Enters Aries", [whole, harmonic12, aries]],
    ["Mars Retrograde", [planet, whole, taurus]],
    ["Equinox Watch", [harmonic6, aries]],
  ];

  for (const [name, eventTags] of given) {
    await tagCalendarEvent(database, name, eventTags);
  }

  await refreshTagViews(database);

  return {
    aries,
    aspectRank,
    bodyType,
    harmonic,
    harmonic2,
    harmonic6,
    harmonic12,
    luminary,
    major,
    moon,
    planet,
    sign,
    signPortion,
    taurus,
    whole,
  };
}

/**
 * Serves `EventsModule` over Apollo and Express, against a migrated Postgres
 * container on an ephemeral port. Nothing is seeded: call {@link seedEvents}.
 */
export async function startEventsApplication(
  options: { readonly memoryBytes?: number } = {},
): Promise<EventsApplication> {
  const database = await startDatabaseTestingModule({
    ...options,
    // The migrations create DuckLake tables.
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
      MetricsModule,
    ],
    migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
    project: CAELUNDAS_PROJECT,
    validate: (config) => environmentSchema.parse(config),
  });

  try {
    // The tests run the analytical ingest themselves, so the schedule must not.
    await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);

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
  tags: readonly Attribute[],
): Promise<void> {
  const found =
    typeof event === "string"
      ? await database
          .repository(CalendarEvent)
          .findOneByOrFail({ name: event })
      : event;

  for (const tag of tags) {
    await database
      .repository(CalendarEventAttribute)
      .insert({ attributeId: tag.id, calendarEventId: found.id });
  }
}

/** Saves fields and their values. */
function tagSaver(database: DatabaseTestingModule): {
  field: (name: string, slug: string) => Promise<Attribute>;
  value: (field: Attribute, name: string, slug: string) => Promise<Attribute>;
} {
  const tags = attributeRepository(database.dataSource);

  return {
    field: async (name, slug) => tags.save(tags.create({ name, slug })),
    value: async (field, name, slug) =>
      tags.save(tags.create({ name, parent: field, slug })),
  };
}
