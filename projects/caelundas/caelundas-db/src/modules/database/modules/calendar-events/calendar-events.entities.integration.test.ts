import { randomUUID } from "node:crypto";

import moment from "moment-timezone";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  pauseCronJob,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import {
  ANALYTICAL_INGEST_JOB,
  runMigrationsBefore,
  undoMigrationsThrough,
} from "../../../../../testing/undo-migrations";
import {
  CAELUNDAS_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "../../data-source.constants";
import { DatabaseModule } from "../../database.module";

import { CalendarEvent } from "./calendar-events.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** Starting Postgres and running the migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** The generated columns of one event, as the database stores them. */
interface LocalTimeRow {
  end_local_day: string;
  start_local_day: string;
  start_local_hour: null | number;
}

/**
 * Inserts events on a throwaway Postgres migrated by the real migration and
 * asserts the stored generated columns hold each event's local day and hour,
 * and that the analytical ingest copies events and attributes into DuckLake.
 */
describe(CalendarEvent, () => {
  let database: DatabaseTestingModule;

  /** Saves one event without naming the generated columns. */
  async function save(
    start: string,
    end: string,
    timezone: string,
  ): Promise<CalendarEvent> {
    return database.repository(CalendarEvent).save(
      database.repository(CalendarEvent).create({
        end: moment.utc(end),
        latitude: "40.712800",
        longitude: "-74.006000",
        name: "Mars Retrograde",
        note: "Mars stations retrograde",
        start: moment.utc(start),
        timezone,
      }),
    );
  }

  /** Reads the generated columns of one event as text. */
  async function readLocalTime(id: string): Promise<LocalTimeRow | undefined> {
    const [row] = await database.dataSource.query<LocalTimeRow[]>(
      `select start_local_day::text, end_local_day::text, start_local_hour
       from calendar_events where id = $1`,
      [id],
    );

    return row;
  }

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.dataSource.query(
      "truncate calendar_event_attributes, calendar_events cascade",
    );
  });

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("fills the local day and hour of an event in America/New_York on insert", async () => {
    expect.hasAssertions();

    const event = await save(
      "2026-03-05T03:30:00Z",
      "2026-03-05T05:00:00Z",
      "America/New_York",
    );

    await expect(readLocalTime(event.id)).resolves.toStrictEqual({
      end_local_day: "2026-03-05",
      start_local_day: "2026-03-04",
      start_local_hour: 22,
    });
  });

  it("puts a start and end that fall on one UTC day onto the previous local day in a western zone", async () => {
    expect.hasAssertions();

    const event = await save(
      "2026-07-01T03:30:00Z",
      "2026-07-01T05:00:00Z",
      "America/Los_Angeles",
    );

    await expect(readLocalTime(event.id)).resolves.toStrictEqual({
      end_local_day: "2026-06-30",
      start_local_day: "2026-06-30",
      start_local_hour: 20,
    });
  });

  it("puts the same UTC day onto the next local day in an eastern zone", async () => {
    expect.hasAssertions();

    const event = await save(
      "2026-07-01T16:30:00Z",
      "2026-07-01T18:30:00Z",
      "Asia/Tokyo",
    );

    await expect(readLocalTime(event.id)).resolves.toStrictEqual({
      end_local_day: "2026-07-02",
      start_local_day: "2026-07-02",
      start_local_hour: 1,
    });
  });

  it("splits the days when the local midnight falls inside the event", async () => {
    expect.hasAssertions();

    const event = await save(
      "2026-03-05T04:00:00Z",
      "2026-03-05T06:00:00Z",
      "America/New_York",
    );

    await expect(readLocalTime(event.id)).resolves.toStrictEqual({
      end_local_day: "2026-03-05",
      start_local_day: "2026-03-04",
      start_local_hour: 23,
    });
  });

  it("keeps the columns correct when an upsert on the natural key updates the row", async () => {
    expect.hasAssertions();

    const first = await save(
      "2026-03-05T03:30:00Z",
      "2026-03-05T05:00:00Z",
      "America/New_York",
    );

    await database.dataSource.query(
      `insert into calendar_events (name, "start", "end", latitude, longitude, note, timezone)
       values ('Mars Retrograde', '2026-03-05T03:30:00Z', '2026-03-05T05:00:00Z', 40.712800, -74.006000, 'again', 'Asia/Tokyo')
       on conflict on constraint calendar_events_natural_key
       do update set note = excluded.note, timezone = excluded.timezone`,
    );

    const [count] = await database.dataSource.query<[{ count: string }]>(
      `select count(*) as count from calendar_events`,
    );

    expect(count.count).toBe("1");
    await expect(readLocalTime(first.id)).resolves.toStrictEqual({
      end_local_day: "2026-03-05",
      start_local_day: "2026-03-05",
      start_local_hour: 12,
    });
  });

  it("rejects a direct write to a generated column", async () => {
    expect.hasAssertions();

    const event = await save(
      "2026-03-05T03:30:00Z",
      "2026-03-05T05:00:00Z",
      "America/New_York",
    );

    await expect(
      database.dataSource.query(
        `update calendar_events set start_local_day = '2030-01-01' where id = $1`,
        [event.id],
      ),
    ).rejects.toThrow(/(can only be|cannot insert a non-DEFAULT)/u);
    await expect(
      database.dataSource.query(
        `insert into calendar_events (name, "start", "end", latitude, longitude, note, timezone, start_local_hour)
         values ('x', now(), now(), 1, 1, 'x', 'UTC', 3)`,
      ),
    ).rejects.toThrow(/(can only be|cannot insert a non-DEFAULT)/u);
  });

  it("saves an open span through the entity and reads its infinite edges back", async () => {
    expect.hasAssertions();

    const repository = database.repository(CalendarEvent);
    const saved = await repository.save(
      repository.create({
        end: Infinity,
        latitude: "0.000000",
        longitude: "0.000000",
        name: "Galactic Center Open",
        note: "Open at both edges",
        start: -Infinity,
        timezone: "UTC",
      }),
    );
    const [read] = await repository.find({ where: { id: saved.id } });

    expect(read?.start).toBe(-Infinity);
    expect(read?.end).toBe(Infinity);
  });

  describe("caelundas_analytical copies", () => {
    let admin: DataSource;

    const query = async <Row extends object>(
      sql: string,
      parameters: unknown[] = [],
    ): Promise<Row[]> => database.dataSource.query<Row[]>(sql, parameters);

    /** Each row of `source` as JSON with sorted keys, themselves sorted. */
    const jsonRows = async (source: string): Promise<string[]> => {
      const rows = await query(source);
      return rows
        .map((row) => JSON.stringify(row, Object.keys(row).toSorted()))
        .toSorted((left, right) => left.localeCompare(right));
    };

    /** Each column of `table` as its name and type, in name order. */
    const columns = async (table: string): Promise<string[]> => {
      const rows = await query<{ definition: string }>(
        `select attname || ' ' || format_type(atttypid, atttypmod) as definition
           from pg_attribute
          where attrelid = $1::regclass and attnum > 0 and not attisdropped
          order by attname`,
        [table],
      );
      return rows.map(({ definition }) => definition);
    };

    beforeAll(async () => {
      admin = new DataSource({ type: "postgres", ...database.container.admin });
      await admin.initialize();
      // The test runs the job's command itself, so the schedule must not.
      await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);
    }, CONTAINER_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await admin.destroy();
    });

    it("schedules one job that copies every row and column, the tag links with their event's start, partitioned and sorted by it", async () => {
      expect.hasAssertions();

      const morning = await save(
        "2030-03-04T14:00:00Z",
        "2030-03-04T15:20:00Z",
        "America/New_York",
      );
      const evening = await save(
        "2031-06-01T10:00:00Z",
        "2031-06-01T11:00:00Z",
        "Europe/London",
      );
      const [sign, aries, taurus] = await query<{ id: string }>(
        `insert into attributes ("key", name, slug)
         values ('sign', 'Sign', 'sign'), ('sign_aries', 'Aries', 'aries'), ('sign_taurus', 'Taurus', 'taurus')
         returning id`,
      );
      await query(
        `insert into attribute_edges (source_node, target_node) values ($1, $2), ($1, $3)`,
        [sign?.id, aries?.id, taurus?.id],
      );
      await query(
        `insert into calendar_event_attributes (calendar_event_id, attribute_id) values ($1, $2), ($1, $3), ($4, $2)`,
        [morning.id, aries?.id, taurus?.id, evening.id],
      );

      const [job] = await admin.query<
        { command: string; database: string; username: string }[]
      >("select command, database, username from cron.job where jobname = $1", [
        ANALYTICAL_INGEST_JOB,
      ]);

      expect(job).toMatchObject({
        database: "caelundas_testing",
        username: "caelundas_username",
      });

      // Ingested before the view is refreshed, which marks no change.
      await query(job?.command ?? "missing job");
      await query("refresh materialized view attribute_trees");

      for (const table of [
        "calendar_events",
        "attribute_edges",
        "attribute_trees",
        "attributes",
      ]) {
        const copied = await jsonRows(
          `select * from caelundas_analytical.${table}`,
        );

        expect(copied.length).toBeGreaterThan(0);
        expect(copied).toStrictEqual(
          await jsonRows(`select * from caelundas.${table}`),
        );
        await expect(
          columns(`caelundas_analytical.${table}`),
        ).resolves.toStrictEqual(await columns(`caelundas.${table}`));
      }

      const links = await jsonRows(
        "select * from caelundas_analytical.calendar_event_attributes",
      );

      expect(links).toHaveLength(3);
      expect(links).toStrictEqual(
        await jsonRows(
          `select link.*, event."start" from caelundas.calendar_event_attributes as link
           join caelundas.calendar_events as event on event.id = link.calendar_event_id`,
        ),
      );
      await expect(
        columns("caelundas_analytical.calendar_event_attributes"),
      ).resolves.toStrictEqual([
        "attribute_id uuid",
        "calendar_event_id uuid",
        "start timestamp with time zone",
      ]);
      await expect(
        query(
          `select lake.table_name, partitioned.transform, attribute.column_name
             from ducklake.ducklake_partition_column as partitioned
             join ducklake.ducklake_partition_info as info using (partition_id, table_id)
             join ducklake.ducklake_table as lake using (table_id)
             join ducklake.ducklake_column as attribute using (table_id, column_id)
            where lake.end_snapshot is null and info.end_snapshot is null and attribute.end_snapshot is null
            order by lake.table_name`,
        ),
      ).resolves.toStrictEqual(
        ["calendar_event_attributes", "calendar_events"].map((table) => ({
          column_name: "start",
          table_name: table,
          transform: "year",
        })),
      );
      await expect(
        query(
          `select lake.table_name, sorted.expression
             from ducklake.ducklake_sort_expression as sorted
             join ducklake.ducklake_sort_info as info using (sort_id, table_id)
             join ducklake.ducklake_table as lake using (table_id)
            where lake.end_snapshot is null and info.end_snapshot is null
            order by lake.table_name`,
        ),
      ).resolves.toStrictEqual(
        ["calendar_event_attributes", "calendar_events"].map((table) => ({
          expression: '"start"',
          table_name: table,
        })),
      );
    });

    it("copies an open span with its infinite edges and no local hour", async () => {
      expect.hasAssertions();

      await query(
        `insert into calendar_events ("name", note, start, "end", latitude, longitude, timezone) values ('Great Attractor', '', '-infinity', 'infinity', 0, 0, 'UTC')`,
      );
      await query(
        "call caelundas_analytical.ingest_analytical_data('caelundas', array['calendar_events'])",
      );

      await expect(
        query(
          `select start::text, "end"::text, start_local_day::text, end_local_day::text, start_local_hour from caelundas_analytical.calendar_events where name = 'Great Attractor'`,
        ),
      ).resolves.toStrictEqual([
        {
          end: "infinity",
          end_local_day: "infinity",
          start: "-infinity",
          start_local_day: "-infinity",
          start_local_hour: null,
        },
      ]);
    });

    it("marks a change on a write to each source table", async () => {
      expect.hasAssertions();

      const count = async (): Promise<number> => {
        const [row] = await query<{ count: string }>(
          "select count(*) as count from caelundas_analytical.ingest_changes",
        );
        return Number(row?.count);
      };
      /** How many marks one write adds. */
      const marks = async (write: () => Promise<unknown>): Promise<number> => {
        const before = await count();
        await write();
        return (await count()) - before;
      };
      const event = await save(
        "2032-01-01T10:00:00Z",
        "2032-01-01T11:00:00Z",
        "Europe/London",
      );
      const [parent, tag] = [randomUUID(), randomUUID()];

      await expect(
        marks(async () =>
          query("update calendar_events set note = 'again' where id = $1", [
            event.id,
          ]),
        ),
      ).resolves.toBe(1);
      await expect(
        marks(async () =>
          query(
            `insert into attributes (id, "key", name, slug) values ($1, 'marked', 'Marked', 'marked'), ($2, 'marking', 'Marking', 'marking')`,
            [tag, parent],
          ),
        ),
      ).resolves.toBe(1);
      await expect(
        marks(async () =>
          query(
            "insert into attribute_edges (source_node, target_node) values ($1, $2)",
            [parent, tag],
          ),
        ),
      ).resolves.toBe(1);
      await expect(
        marks(async () =>
          query(
            "insert into calendar_event_attributes (calendar_event_id, attribute_id) values ($1, $2)",
            [event.id, tag],
          ),
        ),
      ).resolves.toBe(1);
    });

    it("removes the job and the tables on revert, and installs them again", async () => {
      expect.hasAssertions();

      const migrator = new DataSource({
        ...database.dataSource.options,
        migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      });
      await migrator.initialize();
      const installed = async (): Promise<number[]> => {
        const jobs = await admin.query<unknown[]>(
          "select 1 from cron.job where jobname = $1",
          [ANALYTICAL_INGEST_JOB],
        );
        const tables = await query(
          "select 1 from pg_class where relnamespace = to_regnamespace('caelundas_analytical') and relkind = 'r'",
        );
        return [jobs.length, tables.length];
      };

      await undoMigrationsThrough(database, "1798100000000", migrator);

      await expect(installed()).resolves.toStrictEqual([0, 0]);

      await runMigrationsBefore(database, "1798400000000", migrator);
      await migrator.destroy();

      // The five copies and the change marks.
      await expect(installed()).resolves.toStrictEqual([1, 6]);
    });
  });
});
