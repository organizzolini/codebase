import { Injectable } from "@nestjs/common";

import type {
  PostgresMergeColumns,
  PostgresMergeLink,
  PostgresMergeTable,
} from "../../postgresql-merge.types";

/**
 * Builds the SQL statements of a merge from identifiers Postgres has already
 * quoted: it reads no database and calls nothing of this workspace.
 * Nullable key columns compare as arrays: two nulls match, and unlike
 * `IS NOT DISTINCT FROM`, Postgres can hash it.
 */
@Injectable()
export class PostgresqlMergeSqlService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** SQL finding page rows that would take another target row's primary key. */
  collisionSql(
    { columns, name }: PostgresMergeTable,
    rows: string,
  ): string | undefined {
    const { matchKey, primary } = columns;
    let sameKey = matchKey.length === primary.length;
    for (const column of matchKey) sameKey &&= primary.includes(column);
    if (sameKey) return undefined;
    const same: string[] = [];
    const shown: string[] = [];
    const matching: string[] = [];
    const found: string[] = [];
    for (const column of primary) {
      same.push(`t.${column} = s.${column}`);
      shown.push(`s.${column}`);
    }
    for (const column of matchKey) {
      const nullable = columns.nullable.includes(column);
      matching.push(
        nullable
          ? `ARRAY[t.${column}] = ARRAY[s.${column}]`
          : `t.${column} = s.${column}`,
      );
      found.push(
        nullable
          ? `ARRAY[k.${column}] = ARRAY[s.${column}]`
          : `k.${column} = s.${column}`,
      );
    }
    // A source row that matches another target row by match key is updated there, so its id is never inserted.
    return `SELECT concat_ws(', ', ${shown.join(", ")}) AS value FROM (${rows}) AS s JOIN ${name} AS t ON ${same.join(" AND ")} WHERE NOT (${matching.join(" AND ")}) AND NOT EXISTS (SELECT 1 FROM ${name} AS k WHERE ${found.join(" AND ")}) LIMIT 5`;
  }

  /**
   * Opens a match-key ordered cursor over `table`, or its rows meeting
   * `limit`, one row of JSON text per fetch. With a `selfReference`, parents
   * come first, each row with its level: null, and last, in a loop.
   */
  declareCursorSql(
    table: string,
    {
      all,
      limit,
      matchKey,
      primary: [id = ""],
      selfReference,
    }: Pick<PostgresMergeColumns, "all" | "matchKey" | "primary"> &
      Pick<PostgresMergeTable, "limit"> & {
        readonly selfReference?: string | undefined;
      },
    cursor: string,
  ): string {
    const where = limit === undefined ? "" : ` WHERE ${limit}`;
    // `limit` never meets a self-reference: the limits refuse such a table.
    if (selfReference !== undefined) {
      const order = matchKey.map((column) => `merge_page.${column}`);
      return `DECLARE ${cursor} NO SCROLL CURSOR FOR WITH RECURSIVE levels AS (SELECT ${id} AS id, 0 AS level FROM ${table} WHERE ${selfReference} IS NULL UNION ALL SELECT child.${id}, levels.level + 1 FROM ${table} AS child JOIN levels ON child.${selfReference} = levels.id) SELECT to_jsonb(merge_page)::text AS row, levels.level FROM (SELECT ${all.join(", ")} FROM ${table}) AS merge_page LEFT JOIN levels ON levels.id = merge_page.${id} ORDER BY levels.level, ${order.join(", ")}`;
    }
    return `DECLARE ${cursor} NO SCROLL CURSOR FOR SELECT to_jsonb(merge_page)::text AS row FROM (SELECT ${all.join(", ")} FROM ${table}${where} ORDER BY ${matchKey.join(", ")}) AS merge_page`;
  }

  /** The columns a page leaves out, which the deferred write fills. */
  deferredColumns(links: readonly PostgresMergeLink[]): string[] {
    const columns: string[] = [];
    for (const { column, deferred } of links) {
      if (deferred) columns.push(column);
    }
    return columns;
  }

  /** SQL writing one deferred link of a page, returning whether each row was touched earlier. */
  deferredWriteSql(
    { columns, map: own = "", name }: PostgresMergeTable,
    { column, map }: PostgresMergeLink,
  ): string {
    const [id = ""] = columns.primary;
    // `xmin` is this transaction's id only while the merge opens no nested
    // transaction: one would stamp rows with another id and break the count.
    return `WITH todo AS (SELECT t.${id} AS id, mp.target_id AS parent, (t.xmin = pg_current_xact_id()::xid) AS touched FROM jsonb_populate_recordset(NULL::${name}, $1::jsonb) AS s JOIN ${own} AS ms ON ms.source_id = s.${id} JOIN ${name} AS t ON t.${id} = ms.target_id LEFT JOIN ${map} AS mp ON mp.source_id = s.${column} WHERE t.${column} IS DISTINCT FROM mp.target_id), changed AS (UPDATE ${name} AS target SET ${column} = todo.parent FROM todo WHERE target.${id} = todo.id RETURNING todo.touched) SELECT touched FROM changed`;
  }

  /** SQL recording a page's rows in the table's id map, by match key. */
  fillMapSql(
    { columns, map, name }: PostgresMergeTable,
    rows: string,
  ): string | undefined {
    if (map === undefined) return undefined;
    const [id = ""] = columns.primary;
    const matching: string[] = [];
    for (const column of columns.matchKey) {
      matching.push(
        columns.nullable.includes(column)
          ? `ARRAY[t.${column}] = ARRAY[s.${column}]`
          : `t.${column} = s.${column}`,
      );
    }
    return `INSERT INTO ${map} (source_id, target_id) SELECT s.${id}, t.${id} FROM (${rows}) AS s JOIN ${name} AS t ON ${matching.join(" AND ")} WHERE true ON CONFLICT DO NOTHING`;
  }

  /** Quotes one identifier, doubling any quote inside it. */
  quoteIdentifier(identifier: string): string {
    return `"${identifier.replaceAll('"', '""')}"`;
  }

  /** SQL reading a page's rows with translated columns holding the target's parent ids. */
  translatedRowsSql({ columns, links, name }: PostgresMergeTable): string {
    const joins: string[] = [];
    const aliases = new Map<string, string>();
    for (const { column, deferred, map } of links) {
      if (deferred) continue;
      const alias = `m${String(aliases.size)}`;
      aliases.set(column, alias);
      joins.push(
        `LEFT JOIN ${map} AS ${alias} ON ${alias}.source_id = p.${column}`,
      );
    }
    const selected: string[] = [];
    for (const column of columns.all) {
      const alias = aliases.get(column);
      selected.push(
        alias === undefined ? `p.${column}` : `${alias}.target_id AS ${column}`,
      );
    }
    return `SELECT ${selected.join(", ")} FROM jsonb_populate_recordset(NULL::${name}, $1::jsonb) AS p ${joins.join(" ")}`;
  }

  /** SQL finding a page's values of a link's column that have no row in its map. */
  unresolvedSql(table: string, { column, map }: PostgresMergeLink): string {
    return `SELECT DISTINCT p.${column}::text AS value FROM jsonb_populate_recordset(NULL::${table}, $1::jsonb) AS p LEFT JOIN ${map} AS m ON m.source_id = p.${column} WHERE p.${column} IS NOT NULL AND m.source_id IS NULL LIMIT 5`;
  }

  /** SQL upserting a page by match key; a matched row keeps its primary key. */
  upsertPageSql(
    { columns: { all, matchKey, primary }, links, name }: PostgresMergeTable,
    rows: string,
  ): string {
    const deferred = new Set<string>();
    for (const link of links) {
      if (link.deferred) deferred.add(link.column);
    }
    const assignments: string[] = [];
    const current: string[] = [];
    const incoming: string[] = [];
    const written: string[] = [];
    for (const column of all) {
      if (deferred.has(column)) continue;
      written.push(column);
      if (matchKey.includes(column) || primary.includes(column)) continue;
      assignments.push(`${column} = EXCLUDED.${column}`);
      current.push(`target.${column}::text`);
      incoming.push(`EXCLUDED.${column}::text`);
    }
    const conflict =
      assignments.length === 0
        ? "DO NOTHING"
        : `DO UPDATE SET ${assignments.join(", ")} WHERE (${current.join(", ")}) IS DISTINCT FROM (${incoming.join(", ")})`;

    return `INSERT INTO ${name} AS target (${written.join(", ")}) OVERRIDING SYSTEM VALUE SELECT ${written.join(", ")} FROM (${rows}) AS s ON CONFLICT (${matchKey.join(", ")}) ${conflict} RETURNING (xmax = 0) AS inserted`;
  }
}
