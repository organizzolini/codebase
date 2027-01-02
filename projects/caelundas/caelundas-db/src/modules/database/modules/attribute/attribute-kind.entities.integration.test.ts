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
const MIGRATION = "1799200000000";

/** Just after it, so that a later migration stays pending. */
const AFTER_MIGRATION = "1799200000001";

/** Each attribute's key, name and slug before the migration, then after it. */
const ATTRIBUTES = [
  ["eclipse-type | Eclipse Type | eclipse-type", undefined],
  ["event-type | Event Type | event-type", "kind | Kind | kind"],
  ["event-type_lunar | Lunar | lunar", "kind_lunar | Lunar | lunar"],
  ["event-type_sign | Sign | sign", "kind_sign | Sign | sign"],
] as const;

const BEFORE = ATTRIBUTES.map(([before]) => before);

const AFTER = ATTRIBUTES.map(([before, after]) => after ?? before);

/**
 * Verifies the migration that renames the Event Type attribute to Kind, both
 * ways, against a real Postgres container.
 */
describe("the kind attribute", () => {
  let database: DatabaseTestingModule;
  let ids: string[] = [];

  /** Every row of a select, one string of its values each. */
  const lines = async (select: string): Promise<string[]> => {
    const found = await database.dataSource.query<{ line: string }[]>(select);
    return found.map(({ line }) => line);
  };

  /** Each attribute's key, name and slug. */
  const attributeLines = async (): Promise<string[]> =>
    lines(
      `select concat_ws(' | ', "key", name, slug) as line from attributes order by "key" collate "C"`,
    );

  /** Each attribute's id, in an order the rename keeps. */
  const attributeIds = async (): Promise<string[]> =>
    lines(`select id::text as line from attributes order by id`);

  /** The key of the attribute the one event links to. */
  const eventKeys = async (): Promise<string[]> =>
    lines(
      `select a."key" as line from calendar_event_attributes l join attributes a on a.id = l.attribute_id`,
    );

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
    await undoMigrationsThrough(database, MIGRATION);

    for (const before of BEFORE) {
      await database.dataSource.query(
        `with added as (insert into attributes ("key", name, slug, rank) values ($1, $2, $3, 1) returning id) insert into attribute_edges (source_node, target_node) select f.id, added.id from attributes f, added where strpos($1, '_') > 0 and f."key" = split_part($1, '_', 1)`,
        before.split(" | "),
      );
    }

    await database.dataSource.query(
      `with event as (insert into calendar_events (name, note, start, "end", latitude, longitude, timezone) values ('Full Moon', '', '2026-01-01Z', '2026-01-02Z', 0, 0, 'UTC') returning id) insert into calendar_event_attributes (calendar_event_id, attribute_id) select event.id, a.id from event, attributes a where a."key" = 'event-type_lunar'`,
    );
    ids = await attributeIds();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("renames the attribute and its values, keeping ids and links", async () => {
    expect.hasAssertions();

    await runMigrationsBefore(database, AFTER_MIGRATION);

    await expect(attributeLines()).resolves.toStrictEqual(AFTER);
    await expect(attributeIds()).resolves.toStrictEqual(ids);
    await expect(eventKeys()).resolves.toStrictEqual(["kind_lunar"]);
  });

  it("restores the old name when reverted", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, MIGRATION);

    await expect(attributeLines()).resolves.toStrictEqual(BEFORE);
    await expect(attributeIds()).resolves.toStrictEqual(ids);
    await expect(eventKeys()).resolves.toStrictEqual(["event-type_lunar"]);
  });
});
