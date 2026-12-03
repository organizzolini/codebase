import moment from "moment-timezone";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import {
  CAELUNDAS_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";
import { DatabaseService } from "./database.service";
import { CalendarEvent } from "./modules/calendar-events/calendar-event.entity";
import { ConstellationEdge } from "./modules/night-sky/constellation-edge.entity";
import { Constellation } from "./modules/night-sky/constellation.entity";
import { Star } from "./modules/night-sky/star.entity";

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
describe(DatabaseModule, () => {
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
      "skyfield_constellation_edges",
      "skyfield_constellations",
      "skyfield_stars",
      "stars",
      "tag_edges",
      "tags",
      "typeorm_metadata",
    ]);
  });

  it("has replaced constellation_lines with constellation_edges, its constraints named as the entity names them", async () => {
    expect.hasAssertions();

    const tables = await database.dataSource.query<{ name: string }[]>(
      String.raw`select table_name as name from information_schema.tables where table_schema = $1 and table_name like 'constellation\_%'`,
      [database.container.connection.schema],
    );
    const constraints = await database.dataSource.query<{ name: string }[]>(
      `select constraint_name as name from information_schema.table_constraints where table_schema = $1 and table_name = 'constellation_edges'`,
      [database.container.connection.schema],
    );

    expect(tables).toStrictEqual([{ name: "constellation_edges" }]);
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

  describe("skyfield tables beside the night-sky tables", () => {
    const count = async (table: string): Promise<number> => {
      const [row] = await database.dataSource.query<{ total: number }[]>(
        `select count(*)::int as total from ${table}`,
      );
      return row?.total ?? 0;
    };

    it("keeps each night-sky write in step, through insert, update and delete", async () => {
      expect.hasAssertions();

      await database.dataSource.transaction(async (manager) => {
        await manager.insert(Star, [
          {
            colorIndex: 0.6,
            declinationDegrees: 10,
            hipparcosNumber: 1,
            magnitude: 2,
            rightAscensionHours: 3,
          },
          {
            colorIndex: 0.7,
            declinationDegrees: 11,
            hipparcosNumber: 2,
            magnitude: 3,
            rightAscensionHours: 4,
          },
        ]);
        await manager.insert(Constellation, {
          designation: "Tst",
          isZodiac: false,
          name: "Test",
        });
        await manager.insert(ConstellationEdge, {
          constellationId: "Tst",
          sourceNode: 1,
          targetNode: 2,
        });
      });
      await database.dataSource.query(
        `update stars set magnitude = 9 where hipparcos_number = 1`,
      );
      await database.dataSource.query(
        `update constellations set name = 'Renamed' where designation = 'Tst'`,
      );
      await database.dataSource.query(
        `update constellation_edges set target_node = 1, source_node = 2 where constellation_id = 'Tst'`,
      );

      await expect(
        database.dataSource.query<unknown[]>(
          `select hipparcos_number::int as number, magnitude from skyfield_stars order by 1`,
        ),
      ).resolves.toStrictEqual([
        { magnitude: 9, number: 1 },
        { magnitude: 3, number: 2 },
      ]);
      await expect(
        database.dataSource.query<unknown[]>(
          `select name from skyfield_constellations where designation = 'Tst'`,
        ),
      ).resolves.toStrictEqual([{ name: "Renamed" }]);
      await expect(
        database.dataSource.query<unknown[]>(
          `select source_node::int as source, target_node::int as target from skyfield_constellation_edges`,
        ),
      ).resolves.toStrictEqual([{ source: 2, target: 1 }]);

      await database.dataSource.query(
        `delete from constellations where designation = 'Tst'`,
      );
      await database.dataSource.query(`delete from stars`);

      await expect(count("skyfield_constellation_edges")).resolves.toBe(0);
      await expect(count("skyfield_constellations")).resolves.toBe(0);
      await expect(count("skyfield_stars")).resolves.toBe(0);
    });

    it("names the keys and indexes as the entities will, so the later rename generates nothing", async () => {
      expect.hasAssertions();

      const constraints = await database.dataSource.query<{ name: string }[]>(
        String.raw`select constraint_name as name from information_schema.table_constraints where table_schema = $1 and table_name like 'skyfield\_%' and constraint_type in ('PRIMARY KEY', 'FOREIGN KEY')`,
        [database.container.connection.schema],
      );
      const [indexes] = await database.dataSource.query<
        { source: null | string; target: null | string }[]
      >(
        `select to_regclass('skyfield_constellation_edges_source_node')::text as source, to_regclass('skyfield_constellation_edges_target_node')::text as target`,
      );

      expect(constraints.map(({ name }) => name).toSorted()).toStrictEqual([
        "FK_1f5867793f6213bebe2cd02518b",
        "FK_2a1870cf572dba0e3273cc3a859",
        "FK_abadfe4e84df77e90441102c437",
        "PK_05c551d94ebb7013c799b4db897",
        "PK_7c9658f16b2b17f871a28ef4ad3",
        "PK_ba7ffda278ef137975f3b58f371",
      ]);
      expect(indexes).toStrictEqual({
        source: "skyfield_constellation_edges_source_node",
        target: "skyfield_constellation_edges_target_node",
      });
    });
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
    expect(read.start.toISOString()).toBe("2026-03-04T14:00:00.000Z");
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
});
