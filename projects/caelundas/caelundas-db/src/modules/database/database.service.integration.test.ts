import moment from "moment-timezone";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createGraphRepository } from "@codebase/persistence";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  CAELUNDAS_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";
import { DatabaseService } from "./database.service";
import { CalendarEvent } from "./modules/calendar-events/calendar-events.entities";
import { Dimension } from "./modules/facets/facets.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Repository } from "typeorm";

// 🧪 Tests

/** Starting Postgres and running the migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const UUID_V7 =
  /^[\da-f]{8}-[\da-f]{4}-7[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/u;

const NATURAL_KEY = ["name", "start", "end", "latitude", "longitude"];

/**
 * Boots the real `DatabaseModule` from configuration alone, the way
 * an application does, against a throwaway Postgres container migrated by the
 * project's real migration, and asserts the schema that migration builds and
 * the way entities read and write it.
 */
describe(DatabaseService, () => {
  let database: DatabaseTestingModule;
  let events: Repository<CalendarEvent>;

  const detected = (overrides: Partial<CalendarEvent> = {}): CalendarEvent =>
    Object.assign(new CalendarEvent(), {
      end: moment.utc("2026-03-04T15:20:00.000Z"),
      latitude: "40.712800",
      longitude: "-74.006000",
      name: "Mars Retrograde",
      note: "Mars stations retrograde",
      start: moment.utc("2026-03-04T14:00:00.000Z"),
      timezone: "America/New_York",
      ...overrides,
    });

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
    events = database.repository(CalendarEvent);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  });

  it("connects as the caelundas role to the caelundas schema", () => {
    expect.hasAssertions();

    expect(database.module.get(DatabaseService).isConnected()).toBe(true);
    expect(database.container.connection.schema).toBe("caelundas");
    expect(database.container.connection.username).toBe("caelundas_username");
  });

  it("creates every table the entities describe, and nothing else", async () => {
    expect.hasAssertions();

    const relations = await database.dataSource.query<{ name: string }[]>(
      `select table_name as name from information_schema.tables where table_schema = $1 order by table_name`,
      [database.container.connection.schema],
    );

    expect(relations.map(({ name }) => name)).toStrictEqual([
      "calendar_event_facts",
      "calendar_event_tags",
      "calendar_events",
      "constellation_boundaries",
      "constellation_edges",
      "constellations",
      "dimension_edges",
      "dimensions",
      "filters",
      "group_dimensions",
      "groups",
      "measures",
      "metric_expressions",
      "metric_expressions_closure",
      "metrics",
      "migrations",
      "stars",
      "tag_edges",
      "tags",
      "typeorm_metadata",
    ]);
  });

  it("has replaced constellation_lines with constellation_edges and added constellation_boundaries, its constraints named as the entity names them", async () => {
    expect.hasAssertions();

    const tables = await database.dataSource.query<{ name: string }[]>(
      String.raw`select table_name as name from information_schema.tables where table_schema = $1 and table_name like 'constellation\_%' order by table_name`,
      [database.container.connection.schema],
    );
    const constraints = await database.dataSource.query<{ name: string }[]>(
      `select constraint_name as name from information_schema.table_constraints where table_schema = $1 and table_name = 'constellation_edges'`,
      [database.container.connection.schema],
    );

    expect(tables).toStrictEqual([
      { name: "constellation_boundaries" },
      { name: "constellation_edges" },
    ]);
    expect(constraints.map(({ name }) => name).toSorted()).toStrictEqual([
      "FK_037fc3e87b256f309e5cf499cde",
      "FK_0d6cd1241fe640015005c630a03",
      "FK_a7954f4db381f98e1b7a734b1c5",
      "PK_bfdda0678824ee2374f1c72f018",
      "constellation_edges_constellation_id_not_null",
      "constellation_edges_source_node_not_null",
      "constellation_edges_target_node_not_null",
    ]);
  });

  it("walks the dimensions as a graph repository: the coarser is the parent, the finer the child", async () => {
    expect.hasAssertions();

    const dimensions = createGraphRepository(database.dataSource, Dimension);
    const month = await dimensions.findOneByOrFail({ slug: "month" });
    const parents = await dimensions.getParents(month);
    const children = await dimensions.getChildren(month);
    const above = await dimensions.findAncestors(month);

    expect(parents.map(({ slug }) => slug)).toStrictEqual(["year"]);
    expect(children.map(({ slug }) => slug)).toStrictEqual(["day"]);
    expect(above.map(({ slug }) => slug).toSorted()).toStrictEqual([
      "month",
      "year",
    ]);
  });

  it("gives the role the caelundas search_path without any startup parameter, as behind PgBouncer", async () => {
    expect.hasAssertions();

    const roles = await database.dataSource.query<{ config: string[] }[]>(
      `select rolconfig as config from pg_roles where rolname = 'caelundas_username'`,
    );

    expect(roles[0]?.config).toContain("search_path=caelundas");
  });

  it("matches the entities exactly, so a later migration:generate has nothing to add", async () => {
    expect.hasAssertions();

    const { upQueries } = await database.dataSource.driver
      .createSchemaBuilder()
      .log();

    expect(upQueries.map(({ query }) => query)).toStrictEqual([]);
  });

  it("gives every row a uuidv7 id the database assigned", async () => {
    expect.hasAssertions();

    const saved = await events.save(detected({ name: "uuid check" }));

    expect(saved.id).toMatch(UUID_V7);
  });

  it("stores instants as timestamptz and coordinates as numeric, read back as a Moment in UTC and as text", async () => {
    expect.hasAssertions();

    await events.save(detected({ name: "round trip" }));
    const read = await events.findOneByOrFail({ name: "round trip" });
    const [column] = await database.dataSource.query<
      { latitude: string; start: string }[]
    >(
      `select pg_typeof("start")::text as start, pg_typeof(latitude)::text as latitude from calendar_events limit 1`,
    );

    expect(column).toStrictEqual({
      latitude: "numeric",
      start: "timestamp with time zone",
    });
    expect(moment.isMoment(read.start)).toBe(true);
    expect(moment.isMoment(read.start) && read.start.toISOString()).toBe(
      "2026-03-04T14:00:00.000Z",
    );
    expect(read.latitude).toBe("40.712800");
    expect(read.longitude).toBe("-74.006000");
  });

  it("upserts a re-detected event on its natural key rather than minting a duplicate", async () => {
    expect.hasAssertions();

    const first = await events.upsert(
      [detected({ name: "natural key" })],
      NATURAL_KEY,
    );
    await events.upsert(
      [detected({ name: "natural key", note: "revised" })],
      NATURAL_KEY,
    );

    const rows = await events.findBy({ name: "natural key" });

    expect(rows).toHaveLength(1);
    expect(rows[0]?.note).toBe("revised");
    expect(rows[0]?.id).toBe(first.identifiers[0]?.["id"]);
  });

  it("keeps an event for a second place as a row of its own", async () => {
    expect.hasAssertions();

    await events.upsert(
      [
        detected({ name: "two places" }),
        detected({
          latitude: "51.500000",
          longitude: "0.000000",
          name: "two places",
        }),
      ],
      NATURAL_KEY,
    );

    await expect(events.countBy({ name: "two places" })).resolves.toBe(2);
  });

  it("names the natural key of every surrogate-id table, and the last migration reverses and reapplies cleanly", async () => {
    expect.hasAssertions();

    const naturalKeys = async (): Promise<string[]> => {
      const rows = await database.dataSource.query<{ name: string }[]>(
        String.raw`select indexname as name from pg_indexes where schemaname = current_schema() and indexname like '%\_natural\_key' order by indexname`,
      );
      return rows.map(({ name }) => name);
    };
    const expected = [
      "calendar_events_natural_key",
      "dimensions_natural_key",
      "filters_natural_key",
      "groups_natural_key",
      "measures_natural_key",
      "metric_expressions_natural_key",
      "metrics_natural_key",
      "tags_natural_key",
    ];

    await expect(naturalKeys()).resolves.toStrictEqual(expected);

    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();

    await expect(naturalKeys()).resolves.toStrictEqual([
      "calendar_events_natural_key",
    ]);

    await database.dataSource.runMigrations();

    await expect(naturalKeys()).resolves.toStrictEqual(expected);
  });

  it("keys each tag by its shortest path, a tag under two parents taking the shorter", async () => {
    expect.hasAssertions();

    const tag = async (name: string, slug: string): Promise<string> => {
      const [row] = await database.dataSource.query<{ id: string }[]>(
        `insert into tags (name, slug) values ($1, $2) returning id`,
        [name, slug],
      );
      return row?.id ?? "";
    };
    const edge = async (parent: string, child: string): Promise<void> => {
      await database.dataSource.query(
        `insert into tag_edges (source_node, target_node) values ($1, $2)`,
        [parent, child],
      );
    };

    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    const sign = await tag("Sign", "sign");
    const zodiac = await tag("Zodiac", "zodiac");
    const element = await tag("Element", "element");
    const fire = await tag("Fire", "fire");
    const aries = await tag("Aries", "aries");
    await edge(sign, zodiac);
    await edge(sign, element);
    await edge(element, fire);
    await edge(fire, aries);
    await edge(zodiac, aries);

    await database.dataSource.runMigrations();

    const keys = await database.dataSource.query<{ key: string }[]>(
      `select key from tags order by key`,
    );

    expect(keys.map(({ key }) => key)).toStrictEqual([
      "sign",
      "sign_zodiac",
      "sign_zodiac_aries",
      "sign_zodiac_element",
      "sign_zodiac_element_fire",
    ]);

    await database.dataSource.query(`delete from tags`);
  });

  it("refuses, naming the count, to key tags that share a key, and keeps the rows", async () => {
    expect.hasAssertions();

    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.query(
      `alter table tags disable trigger tags_root_guard`,
    );
    await database.dataSource.query(
      `insert into tags (name, slug) values ('One', 'twin'), ('Two', 'twin')`,
    );

    await expect(database.dataSource.runMigrations()).rejects.toThrow(
      "Cannot key tags: 1 keys are shared by two or more tags",
    );

    const rows = await database.dataSource.query<{ total: string }[]>(
      `select count(*) as total from tags`,
    );

    expect(rows).toStrictEqual([{ total: "2" }]);

    await database.dataSource.query(`delete from tags`);
    await database.dataSource.query(
      `alter table tags enable trigger tags_root_guard`,
    );

    await expect(database.dataSource.runMigrations()).resolves.toHaveLength(6);
  });

  it("renames a filter's period to date where the column was never renamed, keeping the rows and the natural key", async () => {
    expect.hasAssertions();

    const naturalKey = async (): Promise<string | undefined> => {
      const [row] = await database.dataSource.query<{ definition: string }[]>(
        `select indexdef as definition from pg_indexes where schemaname = 'caelundas' and indexname = 'filters_natural_key'`,
      );
      return row?.definition;
    };
    const expected = await naturalKey();

    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.query(
      `alter table filters rename column "date" to "period"`,
    );
    await database.dataSource.query(
      `insert into filters (group_id, "period") select id, '2026-12-05' from groups where slug = 'day'`,
    );

    await database.dataSource.runMigrations();

    const rows = await database.dataSource.query<{ day: string }[]>(
      `select "date"::text as day from filters`,
    );

    expect(rows).toStrictEqual([{ day: "2026-12-05" }]);
    await expect(naturalKey()).resolves.toBe(expected);

    await database.dataSource.query(`delete from filters`);
  });

  it("leaves a filter's date alone where the column is already renamed", async () => {
    expect.hasAssertions();

    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.undoLastMigration();
    await database.dataSource.query(
      `insert into filters (group_id, "date") select id, '2026-12-06' from groups where slug = 'day'`,
    );

    await expect(database.dataSource.runMigrations()).resolves.toHaveLength(5);

    const rows = await database.dataSource.query<{ day: string }[]>(
      `select "date"::text as day from filters`,
    );

    expect(rows).toStrictEqual([{ day: "2026-12-06" }]);

    await database.dataSource.query(`delete from filters`);
  });

  it("opens the stored spans that reach an ephemeris limit, one row each, and leaves instants and real dates", async () => {
    expect.hasAssertions();

    const stored = [
      ["Both limits", "1900-01-01 00:00:00+00", "2100-12-31 23:59:00+00"],
      ["Instant", "1900-01-01 00:00:00+00", "1900-01-01 00:00:00+00"],
      ["Past the limit", "2090-01-01 00:00:00+00", "2100-12-31 23:59:00+00"],
      ["Past the limit", "2090-01-01 00:00:00+00", "2101-01-01 04:59:00+00"],
      ["Real dates", "2026-01-01 00:00:00+00", "2026-01-02 00:00:00+00"],
      ["Starts early", "1899-12-31 14:00:00+00", "1900-02-01 00:00:00+00"],
    ];

    await database.dataSource.undoLastMigration();

    for (const row of stored) {
      await database.dataSource.query(
        `insert into calendar_events ("name", note, "start", "end", latitude, longitude, timezone) values ($1, 'limits', $2, $3, 0, 0, 'UTC')`,
        row,
      );
    }

    await database.dataSource.runMigrations();

    const rows = await database.dataSource.query<
      { edges: string; name: string }[]
    >(
      `select "name", concat("start" at time zone 'UTC', ' to ', "end" at time zone 'UTC') as edges from calendar_events where note = 'limits' order by "name"`,
    );

    expect(rows).toStrictEqual([
      { edges: "-infinity to infinity", name: "Both limits" },
      {
        edges: "1900-01-01 00:00:00 to 1900-01-01 00:00:00",
        name: "Instant",
      },
      { edges: "2090-01-01 00:00:00 to infinity", name: "Past the limit" },
      {
        edges: "2026-01-01 00:00:00 to 2026-01-02 00:00:00",
        name: "Real dates",
      },
      { edges: "-infinity to 1900-02-01 00:00:00", name: "Starts early" },
    ]);

    await database.dataSource.query(
      `delete from calendar_events where note = 'limits'`,
    );
  });

  it("moves an opened span from the unit of its clipped length to Progressive", async () => {
    expect.hasAssertions();

    await database.dataSource.undoLastMigration();
    await database.dataSource.query(
      `insert into tags ("name", slug, "key") values ('Temporality', 'temporality', 'temporality'), ('Progressive', 'progressive', 'temporality_progressive'), ('Years', 'years', 'temporality_progressive_years')`,
    );
    await database.dataSource.query(
      `insert into tag_edges (source_node, target_node) select parent.id, child.id from tags parent, tags child where (parent."key", child."key") in (('temporality', 'temporality_progressive'), ('temporality_progressive', 'temporality_progressive_years'))`,
    );
    await database.dataSource.query(
      `with event as (insert into calendar_events ("name", note, "start", "end", latitude, longitude, timezone) values ('Closed', 'units', '2000-01-01Z', '2020-01-01Z', 0, 0, 'UTC'), ('Open', 'units', '2090-01-01Z', '2100-12-31T23:59Z', 0, 0, 'UTC') returning id) insert into calendar_event_tags (calendar_event_id, tag_id) select event.id, tags.id from event, tags where tags."key" = 'temporality_progressive_years'`,
    );

    await database.dataSource.runMigrations();

    const rows = await database.dataSource.query<
      { key: string; name: string }[]
    >(
      `select e."name", t."key" from calendar_event_tags l join calendar_events e on e.id = l.calendar_event_id join tags t on t.id = l.tag_id order by e."name"`,
    );

    expect(rows).toStrictEqual([
      { key: "temporality_progressive_years", name: "Closed" },
      { key: "temporality_progressive", name: "Open" },
    ]);

    await database.dataSource.query(
      `delete from calendar_events where note = 'units'`,
    );
    await database.dataSource.query(`delete from tags`);
  });
});
