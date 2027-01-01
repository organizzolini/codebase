import { DataSource } from "typeorm";

import { LoggerService } from "@codebase/observability";

import { AnalyticalIngestService } from "../../../../src/modules/postgresql/modules/analytical-ingest/analytical-ingest.service";
import { postgresDataSourceOptions } from "../../../../src/modules/postgresql/modules/postgresql-connection/postgresql-connection.utilities";
import { startPostgresContainer } from "../../../../src/modules/postgresql/modules/postgresql-container/postgresql-container.utilities";

import type { QuerySqlBinder } from "../../../../src/modules/query-sql/query-sql.entities";
import type {
  QuerySqlCondition,
  QuerySqlEntity,
  QuerySqlLinkTable,
  QuerySqlMap,
  QuerySqlStorage,
} from "../../../../src/modules/query-sql/query-sql.types";
import type { MigrationInterface, QueryRunner } from "typeorm";

// 🏷️ Types

/** A running database holding both copies of the fixture. */
export interface QuerySqlFixture {
  /** Runs a statement and its parameters through `AnalyticalIngestService.query`. */
  readonly select: <Row extends object>(
    sql: string,
    sort: readonly [...string[], string],
    parameters: readonly unknown[],
  ) => Promise<Row[]>;

  /** Closes the connection and removes the container. */
  readonly stop: () => Promise<void>;
}

// 🔐 Constants

/** The two copies: a Postgres table and a DuckLake one. */
export const QUERY_SQL_ENGINES = ["postgres", "ducklake"] as const;

/** Every record's id. */
export const QUERY_SQL_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

/** Each tag's ids, `oak` implying `wood`. */
const TAG_IDS: Readonly<Record<string, readonly string[]>> = {
  cloth: [],
  metal: ["3"],
  oak: ["2"],
  wood: ["1", "2"],
};

/** A name's first letter, a project's own attribute. */
const INITIAL = `lower(substr(n."name", 1, 1))`;

/** The flag columns by their slugs. */
const FLAG_COLUMNS: Readonly<Record<string, string>> = {
  blue: `n."is_blue"`,
  green: `n."is_green"`,
  red: `n."is_red"`,
};

/** The plain columns by their slugs, with their types. */
const COLUMNS = {
  active: "boolean",
  born: "date",
  key: "uuid",
  name: "text",
  rank: "bigint",
  score: "double precision",
  seen: "timestamptz",
} as const;

/** One row a record: id, name, rank, then red, green and blue. */
const ITEM_ROWS = `
  (1, 'alpha', 1, true, false, false),
  (2, 'Alphabet', 2, true, true, false),
  (3, 'beta', 3, true, true, true),
  (4, 'O''Neil', 4, false, true, false),
  (5, '100% sure', 5, false, false, true),
  (6, 'under_score', 6, false, false, false),
  (7, 'a.b', 7, false, false, false),
  (8, 'axb', 2, false, false, false),
  (9, NULL, NULL, NULL, NULL, NULL),
  (10, 'other', 10, true, false, false),
  (11, 'gamma', NULL, false, true, NULL),
  (12, 'Delta', 12, false, false, false)`;

/** Tags by record; tag 9 is in no menu. */
const TAG_ROWS =
  "(1, 1), (2, 2), (3, 2), (3, 3), (4, 3), (5, 1), (5, 2), (6, 9), (10, 1), (10, 3)";

/** The attributes whose headings stand for an entity, each with its table. */
const ENTITY_ATTRIBUTES = [
  "color",
  "hardness",
  "initial",
  "material",
  "name",
  "score",
];

/** A property as records name it, its attribute first: `color-weight`. */
const PROPERTY = new RegExp(`^(${ENTITY_ATTRIBUTES.join("|")})-`);

/** Each property's terms over an entity. */
const PROPERTY_TERMS: Readonly<Record<string, readonly string[]>> = {
  "full-title": [`e."title"`],
  key: [`e."title"`],
  weight: [`e."weight"`],
  years: [`e."first"`, `e."last"`],
};

/** Entities' flags by their slugs. */
const HEFT_TERMS: Readonly<Record<string, string>> = {
  heavy: `e."weight" >= 6`,
  light: `e."weight" < 6`,
};

/** The ids entities link to by their slugs. */
const KIN_IDS: Readonly<Record<string, readonly string[]>> = {
  far: ["2"],
  near: ["1"],
};

/** How properties without links are stored, a period sorted by its start. */
const PROPERTY_STORAGES: Readonly<Record<string, QuerySqlStorage>> = {
  "full-title": { kind: "column", sql: `e."title"`, type: "text" },
  heft: {
    columnOf: (slug) => lookUp(HEFT_TERMS, slug),
    kind: "flags",
    values: ["light", "heavy"],
  },
  untold: { filter: overlaps, kind: "custom" },
  weight: { kind: "column", sql: `e."weight"`, type: "bigint" },
  years: {
    filter: overlaps,
    kind: "custom",
    sortKey: () => `e."first"`,
  },
};

/** Tags' entities: one twice, one with no end, a decoy. */
const TAG_ENTITY_ROWS = `
  ('wood', 'Wood, "hard"', 5, 1, 10),
  ('wood', 'Wood, "hard"', 5, 1, 10),
  ('oak', 'Oak', NULL, 4, NULL),
  ('other', 'Decoy', 9, 9, 9)`;

/** Flags' entities, blue having no start and green only a title. */
const COLOR_ENTITY_ROWS = `
  ('red', 'Red', 7, 2, 3),
  ('green', 'Green', NULL, NULL, NULL),
  ('blue', 'Blue', NULL, NULL, 3)`;

/** Names' entities: one twice, one named `other`, one with a quote. */
const NAME_ENTITY_ROWS = `
  ('alpha', 'Alpha', 5, 1, 10),
  ('beta', 'beta', 5, NULL, NULL),
  ('beta', 'beta', 5, NULL, NULL),
  ('O''Neil', 'Apostrophe', NULL, NULL, 3),
  ('other', 'Other', 2, 4, NULL)`;

/** Doubles' entities, by the slugs a heading writes. */
const SCORE_ENTITY_ROWS = `
  ('12', 'Twelve', 1, NULL, NULL),
  ('2.5', 'Half', 3, NULL, NULL)`;

/** The ids each entity links to. */
const KIN_ROWS =
  "('red', 1), ('green', 1), ('green', 2), ('alpha', 2), ('other', 1)";

/** Each entity table's rows, by its attribute. */
const ENTITY_ROWS: Readonly<Record<string, string>> = {
  color: COLOR_ENTITY_ROWS,
  hardness: "('0', 'Loose', 1, NULL, NULL), ('2', 'Soft', 3, 2, 2)",
  initial: "('a', 'Letter', 4, 1, 1)",
  material: TAG_ENTITY_ROWS,
  name: NAME_ENTITY_ROWS,
  score: SCORE_ENTITY_ROWS,
};

// 🧩 Helpers

/** Creates and fills both copies in `fixture_analytical`, the other columns following `id`. */
class CreateQuerySqlFixture1767225900000 implements MigrationInterface {
  /** Drops both copies. */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query("DROP SCHEMA fixture_analytical CASCADE");
  }

  /** Creates and fills both copies. */
  public async up(queryRunner: QueryRunner): Promise<void> {
    const columns = `id bigint, name text, rank bigint, is_red boolean, is_green boolean, is_blue boolean,
      score double precision, born date, seen timestamptz, key uuid, active boolean`;
    const entity =
      "slug text, title text, weight bigint, first bigint, last bigint";
    const entities = Object.entries(ENTITY_ROWS).map(
      ([attribute, rows]) => `
       CREATE TABLE fixture_analytical.item_${attribute}_source (${entity});
       INSERT INTO fixture_analytical.item_${attribute}_source VALUES ${rows};
       CREATE TABLE fixture_analytical.item_${attribute} (${entity}) USING ducklake;
       INSERT INTO fixture_analytical.item_${attribute} SELECT * FROM fixture_analytical.item_${attribute}_source;`,
    );
    // Records without a rank have none of these either.
    await queryRunner.query(
      `CREATE SCHEMA fixture_analytical;
       CREATE TABLE fixture_analytical.item_source (${columns});
       CREATE TABLE fixture_analytical.item_tag_source (item_id bigint, tag_id bigint);
       INSERT INTO fixture_analytical.item_source
         SELECT v.*, v.rank + CASE WHEN v.id = 12 THEN 0 ELSE 0.5 END, date '2020-01-01' + v.rank::int - 1,
           timestamptz '2020-01-01 10:00Z' + (v.rank - 1) * interval '1 day',
           CASE WHEN v.rank IS NOT NULL THEN ('00000000-0000-0000-0000-' || lpad(v.id::text, 12, '0'))::uuid END,
           CASE WHEN v.rank IS NOT NULL THEN v.id % 2 = 1 END
         FROM (VALUES ${ITEM_ROWS}) AS v(id, name, rank, is_red, is_green, is_blue);
       INSERT INTO fixture_analytical.item_tag_source VALUES ${TAG_ROWS};
       ${entities.join("\n")}
       CREATE TABLE fixture_analytical.item_kin_source (item_slug text, kin_id bigint);
       INSERT INTO fixture_analytical.item_kin_source VALUES ${KIN_ROWS};
       CREATE TABLE fixture_analytical.item_kin (item_slug text, kin_id bigint) USING ducklake;
       INSERT INTO fixture_analytical.item_kin SELECT * FROM fixture_analytical.item_kin_source;
       CREATE TABLE fixture_analytical.item (${columns}) USING ducklake;
       CREATE TABLE fixture_analytical.item_tag (item_id bigint, tag_id bigint) USING ducklake;
       INSERT INTO fixture_analytical.item SELECT * FROM fixture_analytical.item_source;
       INSERT INTO fixture_analytical.item_tag SELECT * FROM fixture_analytical.item_tag_source`,
    );
  }
}

// 🌎 Public Functions

/** The fixture's map over one copy of the records, aliased `n`. */
export function querySqlFixtureMap(
  engine: (typeof QUERY_SQL_ENGINES)[number],
): QuerySqlMap {
  const suffix = engine === "postgres" ? "_source" : "";
  const flags: QuerySqlStorage = {
    columnOf: (slug) => lookUp(FLAG_COLUMNS, slug),
    kind: "flags",
    values: Object.keys(FLAG_COLUMNS),
  };
  const storages = new Map<string, QuerySqlStorage>([
    ...Object.entries(COLUMNS).map(
      ([slug, type]): [string, QuerySqlStorage] => [
        slug,
        { kind: "column", sql: `n."${slug}"`, type },
      ],
    ),
    ["color", flags],
    [
      "hardness",
      {
        absent: 0,
        kind: "number",
        numbers: new Map([
          ["1", 2],
          ["9", 7.5],
        ]),
        table: {
          item: "item_id",
          table: `"item_tag${suffix}"`,
          type: "bigint",
          value: "tag_id",
        },
      },
    ],
    [
      "initial",
      {
        // Null for a record with no name, which the builder must make false.
        filter: async ({ values }, binder) => {
          const letter = await Promise.resolve(values[0] ?? "");

          return letter === "other"
            ? `n."name" is null`
            : `${INITIAL} = ${binder.bind(letter, "text")}`;
        },
        headings: () => INITIAL,
        kind: "custom",
        sortKey: () => INITIAL,
      },
    ],
    [
      "material",
      {
        idsOf: (slug) => lookUp(TAG_IDS, slug),
        kind: "link",
        numbers: new Map([
          ["metal", 7],
          ["oak", 4],
          ["wood", 2],
        ]),
        table: {
          item: "item_id",
          table: `"item_tag${suffix}"`,
          type: "bigint",
          value: "tag_id",
        },
        values: ["wood", "oak", "metal", "cloth"],
      },
    ],
  ]);

  const kinTable: QuerySqlLinkTable = {
    item: "item_slug",
    table: `"item_kin${suffix}"`,
    type: "bigint",
    value: "kin_id",
  };
  const properties: Readonly<Record<string, QuerySqlStorage>> = {
    ...PROPERTY_STORAGES,
    grade: {
      absent: 0,
      kind: "number",
      numbers: new Map([
        ["1", 5],
        ["2", 3],
      ]),
      table: kinTable,
    },
    kin: {
      idsOf: (slug) => lookUp(KIN_IDS, slug),
      kind: "link",
      table: kinTable,
      values: ["near", "far"],
    },
  };

  return {
    entityOf: (attribute): QuerySqlEntity | undefined =>
      ENTITY_ATTRIBUTES.includes(attribute)
        ? {
            from: `"item_${attribute}${suffix}" as e`,
            key: `e."slug"`,
            read: (slug) => properties[slug.replace(PROPERTY, "")],
            termsOf: (slug) => PROPERTY_TERMS[slug.replace(PROPERTY, "")] ?? [],
          }
        : undefined,
    items: { from: `"item${suffix}" as n`, id: `n."id"` },
    read: (slug) => {
      const of = PROPERTY.exec(slug)?.[1];

      return of === undefined ? storages.get(slug) : { kind: "property", of };
    },
    ties: [`n."id"`],
  };
}

/** Starts a container holding the fixture. */
export async function startQuerySqlFixture(): Promise<QuerySqlFixture> {
  const container = await startPostgresContainer({
    migrations: [CreateQuerySqlFixture1767225900000],
    project: "fixture",
  });
  const dataSource = new DataSource(
    postgresDataSourceOptions(container.connection, {
      entities: [],
      migrations: [],
    }),
  );
  await dataSource.initialize();
  const analyticalIngestService = new AnalyticalIngestService(
    new LoggerService(),
  );

  return {
    select: async <Row extends object>(
      sql: string,
      sort: readonly [...string[], string],
      parameters: readonly unknown[],
    ): Promise<Row[]> =>
      analyticalIngestService.query<Row>(dataSource, { sort, sql }, parameters),
    stop: async (): Promise<void> => {
      await analyticalIngestService.onApplicationShutdown();
      await dataSource.destroy();
      await container.stop();
    },
  };
}

// 🔏 Private Functions

/** A slug's entry, throwing for one the map does not know. */
function lookUp<Value>(
  entries: Readonly<Record<string, Value>>,
  slug: string,
): Value {
  const entry = Object.hasOwn(entries, slug) ? entries[slug] : undefined;
  if (entry === undefined) throw new RangeError(`Unknown value ${slug}.`);

  return entry;
}

/** A period's filter: overlapping the values' period, or having any side. */
async function overlaps(
  { operator, values }: QuerySqlCondition,
  binder: QuerySqlBinder,
): Promise<string> {
  const [start = "", end = ""] = await Promise.resolve(values);

  return operator === "any"
    ? `e."first" is not null or e."last" is not null`
    : `e."first" <= ${binder.bind(end, "bigint")} and e."last" >= ${binder.bind(start, "bigint")}`;
}
