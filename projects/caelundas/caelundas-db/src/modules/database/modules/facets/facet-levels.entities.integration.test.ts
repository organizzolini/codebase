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

/** Where a seeded attribute sits. */
interface AttributeOptions {
  parentKey?: string;
  rank?: number;
  section?: string;
}

/** Starting Postgres and running the migrations takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Each event type of today, and its Event Type as a subtype. */
const TYPE_BY_SUBTYPE = [
  ["sign-transit", "sign"],
  ["simple-aspect", "aspect"],
  ["compound-aspect", "aspect"],
  ["solar-year", "solar"],
  ["solar-apsis", "solar"],
  ["lunar-phase", "lunar"],
  ["lunar-apsis", "lunar"],
  ["solar-day", "terrestrial"],
  ["lunar-day", "terrestrial"],
  ["twilight", "terrestrial"],
  ["direction", "planetary"],
  ["synodic-phase", "planetary"],
  ["eclipse", "eclipse"],
] as const;

/** Each stored Sign Portion, and the Sign Division it is part of. */
const DIVISION_BY_PORTION = [
  ["whole", "whole-sign"],
  ["first-decan", "decans"],
  ["second-decan", "decans"],
  ["third-decan", "decans"],
  ["first-half", "halves"],
  ["second-half", "halves"],
] as const;

/** Today's fields, with their headings and ranks. */
const FIELDS = [
  ["event-type", "Event Type", "Event", 1],
  ["body", "Body", "Body", 2],
  ["sign-portion", "Sign Portion", "Sign", 11],
  ["solar-apsis", "Solar Apsis", "Solar", 23],
  ["lunar-apsis", "Lunar Apsis", "Lunar", 25],
  ["eclipse", "Eclipse", "Eclipse", 34],
  ["temporality", "Temporality", "Time", 38],
  ["duration", "Duration", "Time", 39],
] as const;

/** The old names, each once a view in both schemas. */
const OLD_VIEWS = [
  "calendar_event_tags",
  "tag_edges",
  "tag_trees",
  "tags",
] as const;

/**
 * Verifies the migration that puts attributes on three levels against a real
 * Postgres container: the keys, links, roots and views, both ways.
 */
describe("the three attribute levels", () => {
  let database: DatabaseTestingModule;

  const query = async <Row>(
    sql: string,
    parameters: unknown[] = [],
  ): Promise<Row[]> => database.dataSource.query<Row[]>(sql, parameters);

  /** Every row of a select, one string of its values each. */
  const lines = async (select: string): Promise<string[]> => {
    const found = await query<{ line: string }>(select);
    return found.map(({ line }) => line);
  };

  /** Saves an attribute with its edge, as the guard asks. */
  const addAttribute = async (
    key: string,
    name: string,
    { parentKey, rank = 1, section }: AttributeOptions = {},
  ): Promise<void> => {
    await query(
      `with added as (insert into attributes ("key", name, slug, section, rank, is_default_group) values ($1, $2, $3, $4, $5, $6) returning id) insert into attribute_edges (source_node, target_node) select p.id, added.id from attributes p, added where p."key" = $7`,
      [
        key,
        name,
        name.toLowerCase().replaceAll(" ", "-"),
        section ?? null,
        rank,
        key === "event-type",
        parentKey ?? null,
      ],
    );
  };

  /** An event named `name`, linked to each of the keys. */
  const addEvent = async (
    name: string,
    keys: readonly string[],
  ): Promise<void> => {
    await query(
      `insert into calendar_events (name, note, start, "end", latitude, longitude, timezone) values ($1, '', '2026-01-01Z', '2026-01-02Z', 0, 0, 'UTC')`,
      [name],
    );
    await query(
      `insert into calendar_event_attributes (calendar_event_id, attribute_id) select e.id, a.id from calendar_events e, attributes a where e.name = $1 and a."key" = any($2)`,
      [name, [...keys]],
    );
  };

  /** Each event under the attribute, as the API filters: itself or beneath. */
  const eventsUnder = async (key: string): Promise<string[]> =>
    lines(
      `select distinct e.name as line from calendar_events e join calendar_event_attributes l on l.calendar_event_id = e.id join attribute_trees t on t.descendant_id = l.attribute_id join attributes a on a.id = t.ancestor_id where a."key" = '${key}' order by 1`,
    );

  /** Every attribute as one line, by key. */
  const attributeLines = async (): Promise<string[]> =>
    lines(
      `select concat_ws('|', "key", name, slug, rank, coalesce(section, '-'), is_default_group, is_filterable, is_groupable, is_selectable, is_sortable, coalesce(icon, '-'), coalesce(note, '-')) as line from attributes order by "key" collate "C"`,
    );

  const linkLines = async (): Promise<string[]> =>
    lines(
      `select e.name || ' ' || a."key" as line from calendar_events e join calendar_event_attributes l on l.calendar_event_id = e.id join attributes a on a.id = l.attribute_id order by 1`,
    );

  /** The stored words this migration rewrites. */
  const wordLines = async (): Promise<string[]> =>
    lines(
      `select concat_ws('|', source, slug, name, icon, note) as line from (select 'measure' as source, slug, name, icon, note from measures union all select 'metric', slug, name, icon, note from metrics union all select 'attribute', slug, name, '-', note from attributes where "key" = 'temporality_progressive') as words where slug like 'unique-%' or slug = 'progressive' order by 1`,
    );

  const viewNames = async (): Promise<string[]> =>
    lines(
      `select table_schema || '.' || table_name as line from information_schema.views where table_name in ('tags', 'tag_edges', 'tag_trees', 'calendar_event_tags') order by 1`,
    );

  const seed = async (): Promise<void> => {
    for (const [key, name, section, rank] of FIELDS) {
      await addAttribute(key, name, { rank, section });
    }
    await query(
      `update attributes set icon = 'tags', note = 'What kind of event it is.' where "key" = 'event-type'`,
    );
    for (const [subtype] of TYPE_BY_SUBTYPE) {
      await addAttribute(`event-type_${subtype}`, subtype, {
        parentKey: "event-type",
      });
    }
    for (const [portion] of DIVISION_BY_PORTION) {
      await addAttribute(`sign-portion_${portion}`, portion, {
        parentKey: "sign-portion",
      });
    }
    // The same value name under two attributes, and a root's name as a value.
    await addAttribute("body_mars", "Mars", { parentKey: "body" });
    await addAttribute("solar-apsis_advancing", "Advancing", {
      parentKey: "solar-apsis",
    });
    await addAttribute("lunar-apsis_advancing", "Advancing", {
      parentKey: "lunar-apsis",
    });
    await addAttribute("eclipse_solar", "Solar Eclipse", {
      parentKey: "eclipse",
    });
    await addAttribute("temporality_progressive", "Progressive", {
      parentKey: "temporality",
    });
    await query(
      `update attributes set note = 'Progressing; its tags say how long.' where "key" = 'temporality_progressive'`,
    );

    for (const [subtype] of TYPE_BY_SUBTYPE) {
      await addEvent(subtype, [`event-type_${subtype}`, "body_mars"]);
    }
    for (const [portion] of DIVISION_BY_PORTION) {
      await addEvent(portion, [
        "event-type_sign-transit",
        `sign-portion_${portion}`,
      ]);
    }
    await query("refresh materialized view attribute_trees");
  };

  let oldAttributes: string[];
  let oldLinks: string[];
  let oldBySubtype: Record<string, string[]>;
  let oldWords: string[];

  beforeAll(async () => {
    database = await startDatabaseTestingModule({
      database: DatabaseModule,
      entities: [...DATABASE_ENTITIES],
      migrations: [...CAELUNDAS_DATABASE_MIGRATIONS],
      project: "caelundas",
    });
    await undoMigrationsThrough(database, "1798800000000");
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    await database.close();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("stores no attribute on a database that has none", async () => {
    expect.hasAssertions();

    await runMigrationsBefore(database, "1798900000000");

    await expect(attributeLines()).resolves.toStrictEqual([]);
    await expect(viewNames()).resolves.toStrictEqual([]);

    await undoMigrationsThrough(database, "1798800000000");

    await expect(viewNames()).resolves.toHaveLength(8);
  });

  it("fails counting the events without one subtype", async () => {
    expect.hasAssertions();

    await seed();
    await addEvent("no subtype", ["body_mars"]);
    await addEvent("two subtypes", [
      "event-type_eclipse",
      "event-type_twilight",
    ]);

    await expect(
      runMigrationsBefore(database, "1798900000000"),
    ).rejects.toThrow(
      "1 events have no event subtype and 1 have more than one",
    );

    await query(
      "delete from calendar_events where name in ('no subtype', 'two subtypes')",
    );
  });

  it("fails naming an attribute left without a parent", async () => {
    expect.hasAssertions();

    await addAttribute("stray", "Stray");

    await expect(
      runMigrationsBefore(database, "1798900000000"),
    ).rejects.toThrow("attributes with no parent: stray");

    await query(`delete from attributes where "key" = 'stray'`);
  });

  it("gives every event one Event Type and one Event Subtype, under the same events", async () => {
    expect.hasAssertions();

    oldAttributes = await attributeLines();
    oldLinks = await linkLines();
    oldWords = await wordLines();
    oldBySubtype = {};
    for (const [subtype] of TYPE_BY_SUBTYPE) {
      oldBySubtype[subtype] = await eventsUnder(`event-type_${subtype}`);
    }

    await runMigrationsBefore(database, "1798900000000");

    for (const [subtype] of TYPE_BY_SUBTYPE) {
      await expect(
        eventsUnder(`event-subtype_${subtype}`),
      ).resolves.toStrictEqual(oldBySubtype[subtype]);
    }

    const typed = await lines(
      `select distinct s."key" || ' ' || k."key" as line from calendar_event_attributes l join attributes s on s.id = l.attribute_id and starts_with(s."key", 'event-subtype_') join calendar_event_attributes m on m.calendar_event_id = l.calendar_event_id join attributes k on k.id = m.attribute_id and starts_with(k."key", 'event-type_') order by 1`,
    );

    expect(typed).toStrictEqual(
      TYPE_BY_SUBTYPE.map(
        ([subtype, type]) => `event-subtype_${subtype} event-type_${type}`,
      ).toSorted(),
    );
    await expect(
      lines(
        `select e.name as line from calendar_events e join calendar_event_attributes l on l.calendar_event_id = e.id join attributes a on a.id = l.attribute_id group by e.id, e.name having count(*) filter (where starts_with(a."key", 'event-type_')) <> 1 or count(*) filter (where starts_with(a."key", 'event-subtype_')) <> 1`,
      ),
    ).resolves.toStrictEqual([]);
  });

  it("gives each event the Sign Division of its portion", async () => {
    expect.hasAssertions();

    for (const division of ["whole-sign", "decans", "halves"]) {
      await expect(
        eventsUnder(`sign-division_${division}`),
      ).resolves.toStrictEqual(
        DIVISION_BY_PORTION.filter(([, of]) => of === division)
          .map(([portion]) => portion)
          .toSorted(),
      );
    }
  });

  it("puts each attribute under its root, with no heading of its own", async () => {
    expect.hasAssertions();

    await expect(
      lines(
        `select r."key" || '>' || a."key" || ' ' || a.rank || ' ' || a.is_default_group || ' ' || coalesce(a.section, '-') as line from attributes r join attribute_edges e on e.source_node = r.id join attributes a on a.id = e.target_node where starts_with(r."key", 'root_') order by a.rank`,
      ),
    ).resolves.toStrictEqual([
      "root_event>event-type 1 true -",
      "root_event>event-subtype 2 false -",
      "root_event>temporality 3 false -",
      "root_event>duration 4 false -",
      "root_body>body 5 true -",
      "root_sign>sign-division 14 false -",
      "root_sign>sign-portion 15 false -",
      "root_solar>solar-apsis 27 false -",
      "root_lunar>lunar-apsis 29 false -",
      "root_eclipse>eclipse 38 false -",
    ]);
    await expect(
      lines(
        `select concat_ws(' ', "key", name, rank, is_default_group, is_filterable or is_groupable or is_selectable or is_sortable) as line from attributes where not exists (select from attribute_edges where target_node = id) order by rank`,
      ),
    ).resolves.toStrictEqual(
      [
        "Event",
        "Body",
        "Sign",
        "Aspect",
        "Solar",
        "Lunar",
        "Terrestrial",
        "Planetary",
        "Eclipse",
      ].map(
        (name, index) =>
          `root_${name.toLowerCase()} ${name} ${String(index + 1)} f f`,
      ),
    );
    await expect(
      lines(
        `select "key" as line from attributes group by "key" having count(*) > 1`,
      ),
    ).resolves.toStrictEqual([]);
    await expect(eventsUnder("root_eclipse")).resolves.toStrictEqual([]);
    await expect(eventsUnder("root_event")).resolves.toHaveLength(19);
  });

  it("renames the stored words from tags to attributes", async () => {
    expect.hasAssertions();

    await expect(wordLines()).resolves.toStrictEqual([
      "attribute|progressive|Progressive|-|Progressing; its attributes say how long.",
      "measure|unique-attributes|Unique attributes|tags|The different attributes events carry directly, each counted once.",
      "measure|unique-names|Unique names|fingerprint|The different event names, each counted once.",
      "metric|unique-attributes|Unique attributes|tags|How many different attributes the events carry.",
      "metric|unique-names|Unique names|fingerprint|How many different event names there are.",
    ]);
  });

  it("leaves none of the eight old views", async () => {
    expect.hasAssertions();

    await expect(viewNames()).resolves.toStrictEqual([]);
  });

  it("restores the keys, links and views when reverted", async () => {
    expect.hasAssertions();

    await undoMigrationsThrough(database, "1798800000000");

    await expect(attributeLines()).resolves.toStrictEqual(oldAttributes);
    await expect(linkLines()).resolves.toStrictEqual(oldLinks);
    await expect(wordLines()).resolves.toStrictEqual(oldWords);
    await expect(viewNames()).resolves.toStrictEqual(
      ["caelundas", "caelundas_analytical"]
        .flatMap((schema) => OLD_VIEWS.map((view) => `${schema}.${view}`))
        .toSorted(),
    );
    await expect(runMigrationsBefore(database, "1798800000000")).resolves.toBe(
      0,
    );
  });
});
