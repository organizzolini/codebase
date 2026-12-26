import path from "node:path";

import moment from "moment-timezone";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { Migration1798200000000 } from "../../../migrations/1798200000000-migration";
import { Migration1798400000000 } from "../../../migrations/1798400000000-migration";
import {
  runMigrationsBefore,
  undoMigrationsThrough,
} from "../../../testing/undo-migrations";

import {
  CAELUNDAS_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
} from "./data-source.constants";
import { DatabaseModule } from "./database.module";
import { CalendarEvent } from "./modules/calendar-events/calendar-events.entities";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { Repository } from "typeorm";

// 🧪 Tests

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/**
 * Verifies the tag-key and synodic-stage migration against a real Postgres
 * container booted through `DatabaseModule`.
 */
describe(DatabaseModule, () => {
  let database: DatabaseTestingModule;
  let events: Repository<CalendarEvent>;

  const detected = (overrides: Partial<CalendarEvent> = {}): CalendarEvent =>
    Object.assign(new CalendarEvent(), {
      end: moment.utc("2026-03-04T15:20:00.000Z"),
      latitude: "40.712800",
      longitude: "-74.006000",
      name: "Venus Conjunction",
      note: "Conjunction with the Sun",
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

  it("drops the metrics facts, filters, groups, dimensions, tag sets and their functions, and keeps the tag trees, measures and metrics", async () => {
    expect.hasAssertions();

    const relations = await database.dataSource.query<{ name: string }[]>(
      `select relname as name from pg_class where relnamespace = current_schema()::regnamespace and relkind in ('r', 'm') order by relname`,
    );
    const functions = await database.dataSource.query<{ name: string }[]>(
      `select routine_name as name from information_schema.routines where routine_schema = current_schema() order by routine_name`,
    );

    expect(relations.map(({ name }) => name)).not.toContain(
      "calendar_event_facts",
    );
    expect(relations.map(({ name }) => name)).not.toContain(
      "calendar_event_tag_sets",
    );
    expect(relations.map(({ name }) => name)).not.toContain("dimensions");
    expect(relations.map(({ name }) => name)).not.toContain("dimension_edges");
    expect(relations.map(({ name }) => name)).not.toContain("filters");
    expect(relations.map(({ name }) => name)).not.toContain("group_dimensions");
    expect(relations.map(({ name }) => name)).not.toContain("groups");
    expect(functions.map(({ name }) => name)).not.toContain("expand_keys");
    expect(functions.map(({ name }) => name)).not.toContain("expand_tags");
    expect(functions.map(({ name }) => name)).not.toContain("window_events");
    expect(relations.map(({ name }) => name)).toStrictEqual(
      expect.arrayContaining([
        "attribute_trees",
        "attributes",
        "measures",
        "metrics",
      ]),
    );
  });

  it("merges per-cycle synodic stages under planetary_synodic and rewrites keys between / and _", async () => {
    expect.hasAssertions();

    const idsByKey = new Map<string, string>();
    const addPath = async (
      path: readonly [name: string, slug: string][],
      leaf: { note?: string; rank?: number } = {},
    ): Promise<string> => {
      let parentId: string | undefined;
      let currentKey = "";
      for (const [index, [name, slug]] of path.entries()) {
        currentKey = currentKey === "" ? slug : `${currentKey}/${slug}`;
        const existing = idsByKey.get(currentKey);
        if (existing === undefined) {
          const isLeaf = index === path.length - 1;
          const [row] = await database.dataSource.query<{ id: string }[]>(
            `insert into tags ("key", name, slug, note, rank) values ($1, $2, $3, $4, $5) returning id`,
            [
              currentKey,
              name,
              slug,
              isLeaf ? (leaf.note ?? null) : null,
              isLeaf ? (leaf.rank ?? 0) : 0,
            ],
          );
          const id = row?.id ?? "";
          if (parentId !== undefined) {
            await database.dataSource.query(
              `insert into tag_edges (source_node, target_node) values ($1, $2)`,
              [parentId, id],
            );
          }
          idsByKey.set(currentKey, id);
          parentId = id;
        } else {
          parentId = existing;
        }
      }
      return parentId ?? "";
    };

    await undoMigrationsThrough(database, "1797400000000");
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Mercurian", "mercurian"],
      ],
      { rank: 1 },
    );
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Venusian", "venusian"],
      ],
      { rank: 2 },
    );
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Martian", "martian"],
      ],
      { rank: 3 },
    );
    const firstStage = await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Venusian", "venusian"],
        ["Conjunction", "conjunction"],
      ],
      { rank: 1 },
    );
    const firstPhase = await addPath([
      ["Planetary", "planetary"],
      ["Synodic", "synodic"],
      ["Venusian", "venusian"],
      ["Conjunction", "conjunction"],
      ["Inferior Conjunction", "inferior-conjunction"],
    ]);
    await addPath([
      ["Planetary", "planetary"],
      ["Synodic", "synodic"],
      ["Venusian", "venusian"],
      ["Conjunction", "conjunction"],
      ["Full", "full"],
    ]);
    const secondStage = await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Mercurian", "mercurian"],
        ["Conjunction", "conjunction"],
      ],
      { rank: 1 },
    );
    const secondPhase = await addPath([
      ["Planetary", "planetary"],
      ["Synodic", "synodic"],
      ["Mercurian", "mercurian"],
      ["Conjunction", "conjunction"],
      ["Inferior Conjunction", "inferior-conjunction"],
    ]);
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Venusian", "venusian"],
        ["Rise and set", "rise-and-set"],
      ],
      { rank: 2 },
    );
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Venusian", "venusian"],
        ["Visibility", "visibility"],
      ],
      { rank: 3 },
    );
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Venusian", "venusian"],
        ["Widening", "widening"],
      ],
      { rank: 4 },
    );
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Venusian", "venusian"],
        ["Elongation", "elongation"],
      ],
      { rank: 5 },
    );
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Venusian", "venusian"],
        ["Brightest", "brightest"],
      ],
      { rank: 6 },
    );
    const thirdStage = await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Martian", "martian"],
        ["Opposition", "opposition"],
      ],
      { rank: 7 },
    );
    await addPath(
      [
        ["Planetary", "planetary"],
        ["Synodic", "synodic"],
        ["Martian", "martian"],
        ["Closing", "closing"],
      ],
      { rank: 8 },
    );
    const untouchedTag = await addPath(
      [
        ["Aspect", "aspect"],
        ["Simple", "simple"],
        ["Major", "major"],
        ["Conjunction", "conjunction"],
      ],
      { note: "Zero degrees.", rank: 1 },
    );
    const firstEvent = await events.save(
      detected({ name: "Venus Conjunction" }),
    );
    const secondEvent = await events.save(
      detected({ name: "Mercury Conjunction" }),
    );
    const thirdEvent = await events.save(detected({ name: "Mars Opposition" }));
    await database.dataSource.query(
      `insert into calendar_event_tags (calendar_event_id, tag_id) values ($1, $2), ($1, $3), ($4, $5), ($4, $6), ($7, $8)`,
      [
        firstEvent.id,
        firstStage,
        firstPhase,
        secondEvent.id,
        secondStage,
        secondPhase,
        thirdEvent.id,
        thirdStage,
      ],
    );
    await database.dataSource.query(`refresh materialized view tag_trees`);

    await runMigrationsBefore(database, "1798400000000");

    const keys = await database.dataSource.query<{ key: string }[]>(
      `select "key" from tags order by "key"`,
    );
    const stageEvents = await database.dataSource.query<{ name: string }[]>(
      `select e.name from calendar_events as e inner join calendar_event_tags as et on e.id = et.calendar_event_id inner join tags as t on et.tag_id = t.id where t."key" = 'planetary_synodic_conjunction' order by e.name`,
    );
    const phaseEvents = await database.dataSource.query<{ name: string }[]>(
      `select e.name from calendar_events as e inner join calendar_event_tags as et on e.id = et.calendar_event_id inner join tags as t on et.tag_id = t.id where t."key" = 'planetary_synodic_conjunction_inferior-conjunction' order by e.name`,
    );
    const stageParents = await database.dataSource.query<{ key: string }[]>(
      `select p."key" from tag_edges as e inner join tags as p on e.source_node = p.id inner join tags as c on e.target_node = c.id where c."key" in ('planetary_synodic_conjunction', 'planetary_synodic_opposition') order by c."key"`,
    );
    const treeAncestors = await database.dataSource.query<{ key: string }[]>(
      `select a."key" from tag_trees as tt inner join tags as a on tt.ancestor_id = a.id inner join tags as d on tt.descendant_id = d.id where d."key" = 'planetary_synodic_conjunction_full' order by a."key"`,
    );
    const untouchedRows = await database.dataSource.query<
      { id: string; name: string; note: null | string; rank: number }[]
    >(
      `select id, name, note, rank from tags where "key" = 'aspect_simple_major_conjunction'`,
    );
    const stageRanks = await database.dataSource.query<
      { key: string; rank: number }[]
    >(
      `select c."key", c.rank from tag_edges as e inner join tags as p on e.source_node = p.id inner join tags as c on e.target_node = c.id where p."key" = 'planetary_synodic' order by c.rank, c."key"`,
    );
    const markerEvents = await database.dataSource.query<
      { key: string; name: string }[]
    >(
      `select t."key", e.name from calendar_events as e inner join calendar_event_tags as et on e.id = et.calendar_event_id inner join tags as t on et.tag_id = t.id where t."key" in ('planetary_synodic_mercurian', 'planetary_synodic_venusian', 'planetary_synodic_martian') order by t."key", e.name`,
    );
    const markerFlags = await database.dataSource.query<
      { is_filterable: boolean; is_sortable: boolean; key: string }[]
    >(
      `select "key", is_filterable, is_sortable from tags where "key" in ('planetary_synodic_mercurian', 'planetary_synodic_venusian', 'planetary_synodic_martian') order by "key"`,
    );

    expect(keys.map(({ key }) => key)).toStrictEqual([
      "aspect",
      "aspect_simple",
      "aspect_simple_major",
      "aspect_simple_major_conjunction",
      "planetary",
      "planetary_synodic",
      "planetary_synodic_brightest",
      "planetary_synodic_closing",
      "planetary_synodic_conjunction",
      "planetary_synodic_conjunction_full",
      "planetary_synodic_conjunction_inferior-conjunction",
      "planetary_synodic_elongation",
      "planetary_synodic_martian",
      "planetary_synodic_mercurian",
      "planetary_synodic_opposition",
      "planetary_synodic_rise-and-set",
      "planetary_synodic_venusian",
      "planetary_synodic_visibility",
      "planetary_synodic_widening",
    ]);
    expect(keys.every(({ key }) => !key.includes("/"))).toBe(true);
    expect(stageRanks).toStrictEqual([
      { key: "planetary_synodic_mercurian", rank: 1 },
      { key: "planetary_synodic_venusian", rank: 2 },
      { key: "planetary_synodic_martian", rank: 3 },
      { key: "planetary_synodic_conjunction", rank: 4 },
      { key: "planetary_synodic_rise-and-set", rank: 5 },
      { key: "planetary_synodic_visibility", rank: 6 },
      { key: "planetary_synodic_widening", rank: 7 },
      { key: "planetary_synodic_elongation", rank: 8 },
      { key: "planetary_synodic_brightest", rank: 9 },
      { key: "planetary_synodic_opposition", rank: 10 },
      { key: "planetary_synodic_closing", rank: 11 },
    ]);
    expect(stageEvents.map(({ name }) => name)).toStrictEqual([
      "Mercury Conjunction",
      "Venus Conjunction",
    ]);
    expect(markerEvents).toStrictEqual([
      { key: "planetary_synodic_martian", name: "Mars Opposition" },
      { key: "planetary_synodic_mercurian", name: "Mercury Conjunction" },
      { key: "planetary_synodic_venusian", name: "Venus Conjunction" },
    ]);
    expect(markerFlags).toStrictEqual([
      {
        is_filterable: true,
        is_sortable: false,
        key: "planetary_synodic_martian",
      },
      {
        is_filterable: true,
        is_sortable: false,
        key: "planetary_synodic_mercurian",
      },
      {
        is_filterable: true,
        is_sortable: false,
        key: "planetary_synodic_venusian",
      },
    ]);
    expect(phaseEvents.map(({ name }) => name)).toStrictEqual([
      "Mercury Conjunction",
      "Venus Conjunction",
    ]);
    expect(stageParents).toStrictEqual([
      { key: "planetary_synodic" },
      { key: "planetary_synodic" },
    ]);
    expect(treeAncestors.map(({ key }) => key)).toStrictEqual([
      "planetary",
      "planetary_synodic",
      "planetary_synodic_conjunction",
      "planetary_synodic_conjunction_full",
    ]);
    expect(untouchedRows).toStrictEqual([
      {
        id: untouchedTag,
        name: "Conjunction",
        note: "Zero degrees.",
        rank: 1,
      },
    ]);
    await undoMigrationsThrough(database, "1797400000000");

    const revertedKeys = await database.dataSource.query<{ key: string }[]>(
      `select "key" from tags order by "key"`,
    );

    expect(revertedKeys.map(({ key }) => key)).toStrictEqual([
      "aspect",
      "aspect/simple",
      "aspect/simple/major",
      "aspect/simple/major/conjunction",
      "planetary",
      "planetary/synodic",
      "planetary/synodic/brightest",
      "planetary/synodic/closing",
      "planetary/synodic/conjunction",
      "planetary/synodic/conjunction/full",
      "planetary/synodic/conjunction/inferior-conjunction",
      "planetary/synodic/elongation",
      "planetary/synodic/martian",
      "planetary/synodic/mercurian",
      "planetary/synodic/opposition",
      "planetary/synodic/rise-and-set",
      "planetary/synodic/venusian",
      "planetary/synodic/visibility",
      "planetary/synodic/widening",
    ]);

    await database.dataSource.query(
      `delete from calendar_events where id in ($1, $2, $3)`,
      [firstEvent.id, secondEvent.id, thirdEvent.id],
    );
    await database.dataSource.query(`delete from tags`);
    await database.dataSource.query(`refresh materialized view tag_trees`);

    await database.dataSource.runMigrations();
  });

  it("moves sign dimensions beneath sign_zodiac and ranks them after the twelve signs", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, "1797400000000");

    const insertTag = async (
      key: string,
      name: string,
      slug: string,
      rank: number,
    ): Promise<string> => {
      const [row] = await database.dataSource.query<{ id: string }[]>(
        `insert into tags ("key", name, slug, rank) values ($1, $2, $3, $4) returning id`,
        [key, name, slug, rank],
      );
      return row?.id ?? "";
    };
    const insertEdge = async (parent: string, child: string): Promise<void> => {
      await database.dataSource.query(
        `insert into tag_edges (source_node, target_node) values ($1, $2)`,
        [parent, child],
      );
    };

    const sign = await insertTag("sign", "Sign", "sign", 1);
    const transit = await insertTag("sign/transit", "Transit", "transit", 1);
    const zodiac = await insertTag("sign/zodiac", "Zodiac", "zodiac", 2);
    const aries = await insertTag("sign/zodiac/aries", "Aries", "aries", 1);
    const element = await insertTag("sign/element", "Element", "element", 3);
    const fire = await insertTag("sign/element/fire", "Fire", "fire", 1);
    const modality = await insertTag(
      "sign/modality",
      "Modality",
      "modality",
      4,
    );
    const polarity = await insertTag(
      "sign/polarity",
      "Polarity",
      "polarity",
      5,
    );
    const dignity = await insertTag("sign/dignity", "Dignity", "dignity", 6);

    await insertEdge(sign, transit);
    await insertEdge(sign, zodiac);
    await insertEdge(zodiac, aries);
    await insertEdge(sign, element);
    await insertEdge(element, fire);
    await insertEdge(fire, aries);
    await insertEdge(sign, modality);
    await insertEdge(sign, polarity);
    await insertEdge(sign, dignity);

    await runMigrationsBefore(database, "1798400000000");

    const signChildren = await database.dataSource.query<
      { key: string; rank: number }[]
    >(
      `select c."key", c.rank from tag_edges as e inner join tags as p on e.source_node = p.id inner join tags as c on e.target_node = c.id where p."key" = 'sign' order by c.rank, c."key"`,
    );
    const zodiacChildren = await database.dataSource.query<
      { key: string; rank: number }[]
    >(
      `select c."key", c.rank from tag_edges as e inner join tags as p on e.source_node = p.id inner join tags as c on e.target_node = c.id where p."key" = 'sign_zodiac' order by c.rank, c."key"`,
    );
    const fireAncestors = await database.dataSource.query<{ key: string }[]>(
      `select a."key" from tag_trees as tt inner join tags as a on tt.ancestor_id = a.id inner join tags as d on tt.descendant_id = d.id where d."key" = 'sign_zodiac_element_fire' order by a."key"`,
    );

    expect(signChildren).toStrictEqual([
      { key: "sign_transit", rank: 1 },
      { key: "sign_zodiac", rank: 2 },
      { key: "sign_dignity", rank: 3 },
    ]);
    expect(zodiacChildren).toStrictEqual([
      { key: "sign_zodiac_aries", rank: 1 },
      { key: "sign_zodiac_element", rank: 13 },
      { key: "sign_zodiac_modality", rank: 14 },
      { key: "sign_zodiac_polarity", rank: 15 },
    ]);
    expect(fireAncestors.map(({ key }) => key)).toStrictEqual([
      "sign",
      "sign_zodiac",
      "sign_zodiac_element",
      "sign_zodiac_element_fire",
    ]);

    await database.dataSource.query(`delete from tags`);
    await database.dataSource.query(`refresh materialized view tag_trees`);
  });

  it("enables is_filterable on Minor, Specialty, and Compound child aspect parents", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, "1797800000000");

    for (const [key, name, slug] of [
      ["aspect_simple_minor", "Minor", "minor"],
      ["aspect_simple_specialty", "Specialty", "specialty"],
      ["aspect_compound_triple", "Triple", "triple"],
      ["aspect_compound_focal-body", "Focal Body", "focal-body"],
      ["aspect_harmonic", "Harmonic", "harmonic"],
    ] as const) {
      await database.dataSource.query(
        `insert into tags ("key", name, slug, is_filterable) values ($1, $2, $3, false)`,
        [key, name, slug],
      );
    }

    await runMigrationsBefore(database, "1798400000000");

    const rows = await database.dataSource.query<
      { is_filterable: boolean; key: string }[]
    >(`select "key", is_filterable from tags order by "key"`);

    expect(rows).toStrictEqual([
      { is_filterable: true, key: "aspect_compound_focal-body" },
      { is_filterable: true, key: "aspect_compound_triple" },
      { is_filterable: false, key: "aspect_harmonic" },
      { is_filterable: true, key: "aspect_simple_minor" },
      { is_filterable: true, key: "aspect_simple_specialty" },
    ]);

    await database.dataSource.query(`delete from tags`);
  });

  /** Reverting the drop on its own, from the schema as it stood just before it. */
  describe(Migration1798200000000, () => {
    let database: DatabaseTestingModule;

    /** Each function's whole catalog row, less its newly given id. */
    const definitions = async (): Promise<{ definition: unknown }[]> =>
      database.dataSource.query(
        `select to_jsonb(f) - 'oid' as definition from pg_proc as f where f.oid in (select substring(specific_name from '[0-9]+$')::oid from information_schema.routines where routine_schema = current_schema() and routine_name in ('expand_keys', 'expand_tags', 'window_events')) order by 1`,
      );

    beforeAll(async () => {
      database = await startDatabaseTestingModule({
        entities: [...DATABASE_ENTITIES],
        // Every migration before 1798200000000.
        migrations: [
          path.join(
            import.meta.dirname,
            "../../../migrations/179[5-7]*-migration.ts",
          ),
        ],
        project: "caelundas",
      });
    }, CONTAINER_TIMEOUT_MILLISECONDS);

    afterAll(async () => {
      await database.close();
    });

    it("restores the dropped functions as they stood, and drops them again", async () => {
      expect.hasAssertions();

      const migration = new Migration1798200000000();
      const queryRunner = database.dataSource.createQueryRunner();
      const before = await definitions();

      await migration.up(queryRunner);

      await expect(definitions()).resolves.toStrictEqual([]);

      await migration.down(queryRunner);

      await expect(definitions()).resolves.toStrictEqual(before);

      await migration.up(queryRunner);

      await expect(definitions()).resolves.toStrictEqual([]);

      await queryRunner.release();

      expect(before).toHaveLength(3);
    });
  });

  it("lets every tag table be read while the stored events move", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, "1798400000000");
    await database.dataSource.query(
      `insert into tags ("key", name, slug) values ('aspect', 'Aspect', 'aspect')`,
    );
    const moving = database.dataSource.createQueryRunner();
    const reader = database.dataSource.createQueryRunner();
    await moving.startTransaction();

    try {
      await new Migration1798400000000().up(moving);
      await reader.query(`set lock_timeout = '1s'`);

      for (const table of [
        "tags",
        "tag_edges",
        "tag_trees",
        "calendar_event_tags",
      ]) {
        const counts: unknown = await reader.query(
          `select count(*) from ${table}`,
        );

        expect(counts).toHaveLength(1);
      }
    } finally {
      await moving.rollbackTransaction();
      await reader.query(`reset lock_timeout`);
      await moving.release();
      await reader.release();
      await database.dataSource.query(`delete from tags`);
      await database.dataSource.runMigrations();
    }
  });

  it("moves deep tags to every field value they stood for, refusing an unmapped one and a revert", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, "1798400000000");
    await database.dataSource.query(`delete from tags`);

    // Each old tag's key and the keys of its parents.
    const tree: [string, ...string[]][] = [
      ["aspect"],
      ["aspect_simple", "aspect"],
      ["aspect_simple_major", "aspect_simple"],
      ["aspect_nature_soft"],
      ["aspect_harmonic_harmonic-3"],
      [
        "aspect_harmonic_harmonic-3_trine",
        "aspect_harmonic_harmonic-3",
        "aspect_nature_soft",
        "aspect_simple_major",
      ],
      ["body_planet"],
      ["body_planet_inner_personal", "body_planet"],
      ["body_planet_polarity_malefic", "body_planet"],
      [
        "body_planet_mars",
        "body_planet_inner_personal",
        "body_planet_polarity_malefic",
      ],
      ["sign_transit"],
      ["sign_transit_half", "sign_transit"],
      ["yearly_season_spring"],
      ["temporality_perfective"],
      ["temporality_perfective_boundary", "temporality_perfective"],
      ["temporality_progressive"],
      ["temporality_progressive_days", "temporality_progressive"],
    ];

    for (const [key, ...parents] of tree) {
      await database.dataSource.query(
        `insert into tags ("key", name, slug) values ($1, $1, $1)`,
        [key],
      );
      await database.dataSource.query(
        `insert into tag_edges select parent.id, child.id from tags parent, tags child where child."key" = $1 and parent."key" = any($2)`,
        [key, parents],
      );
    }

    const linked: Record<string, string[]> = {
      "Moved boundary": [
        "temporality_perfective_boundary",
        "temporality_progressive_days",
      ],
      "Moved peak": ["sign_transit_half"],
      "Moved season": ["yearly_season_spring"],
      "Moved trine": [
        "aspect_harmonic_harmonic-3_trine",
        "body_planet_mars",
        "temporality_progressive_days",
      ],
    };

    for (const [name, keys] of Object.entries(linked)) {
      await database.dataSource.query(
        `with event as (insert into calendar_events ("name", note, "start", "end", latitude, longitude, timezone) values ($1, 'moved', '2026-01-01Z', '2026-01-02Z', 0, 0, 'UTC') returning id) insert into calendar_event_tags (calendar_event_id, tag_id) select event.id, tags.id from event, tags where tags."key" = any($2)`,
        [name, keys],
      );
    }
    await database.dataSource.query(
      `insert into tags ("key", name, slug) values ('mystery', 'mystery', 'mystery')`,
    );

    await expect(database.dataSource.runMigrations()).rejects.toThrow(
      "no new tag is mapped for: mystery",
    );

    await database.dataSource.query(`delete from tags where "key" = 'mystery'`);
    await runMigrationsBefore(database, "1798800000000");

    const rows = await database.dataSource.query<
      { keys: string; name: string }[]
    >(
      `select e."name", string_agg(t."key", ' ' order by t."key" collate "C") as keys from calendar_event_tags l join calendar_events e on e.id = l.calendar_event_id join tags t on t.id = l.tag_id where e.note = 'moved' group by e."name" order by e."name"`,
    );

    expect(rows).toStrictEqual([
      { keys: "temporality_boundary", name: "Moved boundary" },
      {
        keys: "event-type_sign-transit sign-portion_second-half",
        name: "Moved peak",
      },
      {
        keys: "body-type_luminary body_sun event-type_solar-year season_spring year-division_quarters year-event_spring-season",
        name: "Moved season",
      },
      {
        keys: "aspect-nature_soft aspect-rank_major body-class_personal body-polarity_malefic body-type_planet body_mars duration_days event-type_simple-aspect harmonic_harmonic-3 simple-aspect_trine temporality_progressive",
        name: "Moved trine",
      },
    ]);
    await expect(
      database.dataSource.query<unknown[]>(
        `select f."key" from tags v join tag_trees c on c.descendant_id = v.id join tags f on f.id = c.ancestor_id where v."key" = 'body_mars' order by f."key"`,
      ),
    ).resolves.toStrictEqual([{ key: "body" }, { key: "body_mars" }]);
    // Selecting or sorting by `duration` means the event's own column.
    await expect(
      database.dataSource.query<unknown[]>(
        `select "key" from tags where strpos("key", '_') = 0 and not (is_selectable and is_sortable)`,
      ),
    ).resolves.toStrictEqual([{ key: "duration" }]);
    await expect(
      undoMigrationsThrough(database, "1798400000000"),
    ).rejects.toThrow("Migration1798400000000 is one-way");

    await database.dataSource.query(
      `delete from calendar_events where note = 'moved'`,
    );
    await database.dataSource.query(`delete from tags`);
  });
});
