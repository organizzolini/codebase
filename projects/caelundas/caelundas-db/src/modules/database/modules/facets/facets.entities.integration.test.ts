import { DataSource } from "typeorm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  pauseCronJob,
  startDatabaseTestingModule,
} from "@codebase/persistence/testing";

import {
  ANALYTICAL_INGEST_JOB,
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

/** How long a job run must stay blocked to count as waiting. */
const BLOCKED_MILLISECONDS = 2000;

const SCHEMAS = ["caelundas", "caelundas_analytical"] as const;

/** Each renamed relation's rows, read through its old name and its new one. */
const RELATIONS = [
  { added: "attributes", columns: "*", removed: "tags" },
  { added: "attribute_edges", columns: "*", removed: "tag_edges" },
  { added: "attribute_trees", columns: "*", removed: "tag_trees" },
  {
    added: "calendar_event_attributes",
    columns: "calendar_event_id, attribute_id as tag_id",
    removed: "calendar_event_tags",
  },
] as const;

/**
 * Verifies the migration that renames the tag tables to attributes against a
 * real Postgres container: the rows, the old names, the ingest and its job.
 */
describe("the rename of tags to attributes", () => {
  let database: DatabaseTestingModule;
  let admin: DataSource;
  let reader: DataSource;
  let oldCatalog: string[];
  let oldCommand: string;
  let oldContents: Record<string, string[]>;

  /** Runs one statement on the module's connection. */
  const query = async <Row>(
    sql: string,
    parameters: unknown[] = [],
  ): Promise<Row[]> => database.dataSource.query<Row[]>(sql, parameters);

  /** Each row of a select as JSON with sorted keys, themselves sorted. */
  const rows = async (select: string): Promise<string[]> => {
    const found = await query<object>(select);
    return found
      .map((row) => JSON.stringify(row, Object.keys(row).toSorted()))
      .toSorted((left, right) => left.localeCompare(right));
  };

  /** Every renamed relation of both schemas, read by one of its names. */
  const contents = async (
    name: "added" | "removed",
  ): Promise<Record<string, string[]>> => {
    const read: Record<string, string[]> = {};

    for (const schema of SCHEMAS) {
      for (const relation of RELATIONS) {
        // The analytical links also carry their event's start.
        const columns =
          name === "removed" || relation.columns === "*"
            ? "*"
            : `${relation.columns}${schema === "caelundas" ? "" : ', "start"'}`;
        read[`${schema}.${relation.removed}`] = await rows(
          `select ${columns} from ${schema}.${relation[name]}`,
        );
      }
    }

    return read;
  };

  /** Every object of both schemas and how it is defined. */
  const catalog = async (): Promise<string[]> =>
    rows(
      String.raw`select n.nspname, c.relkind::text as kind, c.relname as name,
          case when c.relkind in ('v', 'm') then pg_get_viewdef(c.oid) when c.relkind = 'i' then pg_get_indexdef(c.oid) end as definition,
          (select string_agg(a.attname, ',' order by a.attnum) from pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped) as columns
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = any('{${SCHEMAS.join(",")}}')
      union all
      select n.nspname, 'constraint', k.conname, pg_get_constraintdef(k.oid), c.relname
        from pg_constraint k join pg_class c on c.oid = k.conrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = any('{${SCHEMAS.join(",")}}')
      union all
      select n.nspname, 'trigger', t.tgname, pg_get_triggerdef(t.oid), c.relname
        from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace where n.nspname = any('{${SCHEMAS.join(",")}}') and not t.tgisinternal
      union all
      select n.nspname, 'function', p.proname, regexp_replace(trim(p.prosrc), '\s+', ' ', 'g'), null
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = any('{${SCHEMAS.join(",")}}')
      union all
      select "schema", 'metadata', "name", "value", "type" from caelundas.typeorm_metadata`,
    );

  /** The ingest job's row, read from the cron database. */
  const job = async (): Promise<{ active: boolean; command: string }> => {
    const [row] = await admin.query<{ active: boolean; command: string }[]>(
      "select active, command from cron.job where jobname = $1",
      [ANALYTICAL_INGEST_JOB],
    );
    if (row === undefined) {
      throw new Error("no ingest job");
    }
    return row;
  };

  /** Runs the job's current command. */
  const runJob = async (): Promise<void> => {
    const { command } = await job();
    await runAsCron(command);
  };

  /** A connection of its own, as each pg_cron run and each API pod has. */
  const backend = async (): Promise<DataSource> =>
    new DataSource({ ...database.dataSource.options }).initialize();

  /** Runs one job command on a new backend, as pg_cron does. */
  const runAsCron = async (command: string): Promise<void> => {
    const source = await backend();
    try {
      await source.query<unknown[]>(command);
    } finally {
      await source.destroy();
    }
  };

  /** The migration under test, run by hand so its transaction stays open. */
  const rename = (): NonNullable<DataSource["migrations"]>[number] => {
    const migration = database.dataSource.migrations.find(
      ({ name }) => name === "Migration1798700000000",
    );
    if (migration === undefined) {
      throw new Error("no rename migration");
    }
    return migration;
  };

  /** How many job runs wait for the ingest's advisory lock. */
  const waiting = async (): Promise<number> => {
    const found = await query(
      "select from pg_locks where locktype = 'advisory' and not granted and database = (select oid from pg_database where datname = current_database())",
    );
    return found.length;
  };

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
    admin = new DataSource({ type: "postgres", ...database.container.admin });
    await admin.initialize();
    // Its flushes can fail a read just after a rename back on tables this small.
    await admin.query<unknown[]>(
      "alter system set ducklake.maintenance_enabled = off",
    );
    await admin.query<unknown[]>("select pg_reload_conf()");
    // The tests run the job's command themselves, so the schedule must not.
    await pauseCronJob(database.container.admin, ANALYTICAL_INGEST_JOB);
    await undoMigrationsThrough(database, "1798700000000");
    await query(
      `insert into tags ("key", name, slug) values ('body', 'Body', 'body'), ('body_mars', 'Mars', 'mars'), ('body_venus', 'Venus', 'venus')`,
    );
    await query(
      `insert into tag_edges (source_node, target_node) select parent.id, child.id from tags parent, tags child where parent."key" = 'body' and child."key" <> 'body'`,
    );
    await query(
      `insert into calendar_events (name, note, start, "end", latitude, longitude, timezone) values ('One', '', '2026-01-01Z', '2026-01-02Z', 0, 0, 'UTC'), ('Two', '', '2027-01-01Z', '2027-01-02Z', 0, 0, 'UTC')`,
    );
    await query(
      `insert into calendar_event_tags (calendar_event_id, tag_id) select e.id, t.id from calendar_events e, tags t where t."key" <> 'body'`,
    );
    await query("refresh materialized view tag_trees");
    await runJob();
    oldCatalog = await catalog();
    oldContents = await contents("removed");
    ({ command: oldCommand } = await job());
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await admin.destroy();
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("makes a job run after a rolled back rename fail, losing no copied row", async () => {
    expect.hasAssertions();

    // Rolling back a DuckLake ALTER wipes the catalog from the backend's
    // DuckDB until it is recycled, so the rename runs on one of its own.
    const migrator = await backend();
    const runner = migrator.createQueryRunner();
    await runner.startTransaction();

    try {
      await rename().up(runner);
    } finally {
      // The cron database has committed the new command all the same.
      await runner.rollbackTransaction();
      await runner.release();
      await migrator.destroy();
    }
    await query(
      "insert into caelundas_analytical.ingest_changes default values",
    );

    await expect(runJob()).rejects.toThrow("attribute");
    await expect(contents("removed")).resolves.toStrictEqual(oldContents);
  });

  it("makes job runs wait while it renames, keeping every copied row under its new name", async () => {
    expect.hasAssertions();

    // Reads before the rename, as a pod of the previous release has.
    reader = await backend();
    await reader.query<unknown[]>(
      "select * from caelundas_analytical.calendar_event_tags join caelundas_analytical.tags on tags.id = tag_id",
    );
    const migrator = await backend();
    const runner = migrator.createQueryRunner();
    await runner.startTransaction();
    let finished: Promise<PromiseSettledResult<unknown>[]>;

    try {
      await rename().up(runner);
      // One run of the new command, and one of the old, started too late.
      const { command } = await job();
      const runs = [command, oldCommand].map(async (run) => runAsCron(run));
      finished = Promise.allSettled(runs);
      const settled = await Promise.race([
        finished.then(() => true),
        new Promise<boolean>((resolve) => {
          setTimeout(resolve, BLOCKED_MILLISECONDS, false);
        }),
      ]);

      expect(settled).toBe(false);
      await expect(waiting()).resolves.toBe(2);

      await runner.query(
        `insert into migrations ("timestamp", name) values (1798700000000, 'Migration1798700000000')`,
      );
      await runner.commitTransaction();
    } finally {
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      await runner.release();
      await migrator.destroy();
    }

    const [added, removed] = await finished;
    // Both fail whole: the new run's snapshot predates the new names, and the
    // old run finds views. The next run takes the mark neither consumed.
    expect(added?.status).toBe("rejected");
    expect(removed?.status).toBe("rejected");
    await expect(contents("added")).resolves.toStrictEqual(oldContents);
    expect(
      Object.values(oldContents).map(({ length }) => length),
    ).toStrictEqual([3, 2, 5, 4, 3, 2, 5, 4]);
  });

  it("reads the same rows through the old names, in both schemas, on a backend older than the rename", async () => {
    expect.hasAssertions();

    await expect(
      reader.query<unknown[]>(
        "select * from caelundas_analytical.calendar_event_tags join caelundas_analytical.tags on tags.id = tag_id",
      ),
    ).resolves.toHaveLength(4);
    await reader.destroy();

    await expect(contents("removed")).resolves.toStrictEqual(oldContents);
  });

  it("leaves nothing but the old names named after tags", async () => {
    expect.hasAssertions();

    const named = await catalog();
    const tagged = named
      .map((row) => JSON.parse(row) as { kind: string; name: string })
      .filter(
        ({ kind, name }) =>
          /tag/i.test(name) &&
          // Left by the view 1798200000000 dropped.
          !(kind === "metadata" && name === "calendar_event_tag_sets"),
      )
      .map(({ kind, name }) => `${kind} ${name}`)
      .toSorted();

    expect(tagged).toStrictEqual(
      ["calendar_event_tags", "tag_edges", "tag_trees", "tags"]
        .flatMap((name) => [`v ${name}`, `v ${name}`])
        .toSorted(),
    );
  });

  it("names the new tables in the job, paused or not as it was", async () => {
    expect.hasAssertions();

    await expect(job()).resolves.toStrictEqual({
      active: false,
      command: oldCommand.replace(
        "'calendar_event_tags', 'tags', 'tag_edges', 'tag_trees'",
        "'calendar_event_attributes', 'attributes', 'attribute_edges', 'attribute_trees'",
      ),
    });
  });

  it("writes through the old names, guarded and marked, and ingests into the new ones", async () => {
    expect.hasAssertions();

    await runJob();
    await query(
      `insert into tags ("key", name, slug) values ('body_sun', 'Sun', 'sun')`,
    );
    await query(
      `insert into tag_edges (source_node, target_node) select parent.id, child.id from tags parent, tags child where parent."key" = 'body' and child."key" = 'body_sun'`,
    );
    await query(
      `insert into calendar_event_tags (calendar_event_id, tag_id) select e.id, t.id from calendar_events e, tags t where t."key" = 'body_sun' on conflict do nothing`,
    );
    await query("refresh materialized view attribute_trees");

    await expect(
      query(
        `insert into tag_edges (source_node, target_node) select child.id, parent.id from tags parent, tags child where parent."key" = 'body' and child."key" = 'body_sun'`,
      ),
    ).rejects.toThrow("would make the attribute graph cyclic");
    await expect(
      query(
        `insert into attributes ("key", name, slug) values ('other', 'Body', 'body')`,
      ),
    ).rejects.toThrow("shares its name or slug with another root");

    await runJob();

    const copied = await contents("added");

    expect(copied["caelundas_analytical.tags"]).toStrictEqual(
      copied["caelundas.tags"],
    );
    expect(copied["caelundas_analytical.tags"]).toHaveLength(4);
    expect(copied["caelundas_analytical.tag_edges"]).toHaveLength(3);
    expect(copied["caelundas_analytical.tag_trees"]).toHaveLength(7);
    expect(copied["caelundas_analytical.calendar_event_tags"]).toHaveLength(6);
    await expect(contents("removed")).resolves.toStrictEqual(copied);
  });

  it("returns the old schema, job and rows when reverted", async () => {
    expect.hasAssertions();

    const written = await contents("removed");

    await undoMigrationsThrough(database, "1798700000000");

    await expect(catalog()).resolves.toStrictEqual(oldCatalog);
    await expect(contents("removed")).resolves.toStrictEqual(written);
    await expect(job()).resolves.toStrictEqual({
      active: false,
      command: oldCommand,
    });
    await runJob();
    await expect(contents("removed")).resolves.toStrictEqual(written);
  });
});
