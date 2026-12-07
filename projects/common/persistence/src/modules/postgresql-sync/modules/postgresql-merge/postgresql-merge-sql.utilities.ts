import type {
  PostgresMergeColumns,
  PostgresMergeLink,
  PostgresMergeTable,
} from "./postgresql-merge.types";

// 🌎 Public Functions
//
// Every function here builds one statement from identifiers Postgres has
// already quoted, and calls nothing of this workspace: the call-depth gate
// leaves no room under `PostgresqlMergeService.merge` for a helper of a helper.

/**
 * The SQL that finds a page's rows whose primary key a different target row
 * already holds, and that has no match by natural key: the same id, another
 * natural key, so it would be inserted. `rows` is the page as
 * `translatedRowsSql` reads it. Undefined when the key is the primary key.
 */
export function collisionSql(
  { columns, name }: PostgresMergeTable,
  rows: string,
): string | undefined {
  const { key, primary } = columns;
  let sameKey = key.length === primary.length;
  for (const column of key) sameKey &&= primary.includes(column);
  if (sameKey) return undefined;
  const same: string[] = [];
  const shown: string[] = [];
  const matching: string[] = [];
  const found: string[] = [];
  for (const column of primary) {
    same.push(`t.${column} = s.${column}`);
    shown.push(`s.${column}`);
  }
  for (const column of key) {
    const nullable = columns.nullable.includes(column);
    matching.push(
      nullable
        ? `t.${column} IS NOT DISTINCT FROM s.${column}`
        : `t.${column} = s.${column}`,
    );
    found.push(
      nullable
        ? `k.${column} IS NOT DISTINCT FROM s.${column}`
        : `k.${column} = s.${column}`,
    );
  }
  // A source row that matches another target row by key is updated there, so its id is never inserted.
  return `SELECT concat_ws(', ', ${shown.join(", ")}) AS value FROM (${rows}) AS s JOIN ${name} AS t ON ${same.join(" AND ")} WHERE NOT (${matching.join(" AND ")}) AND NOT EXISTS (SELECT 1 FROM ${name} AS k WHERE ${found.join(" AND ")}) LIMIT 5`;
}

/**
 * Opens a cursor over `table` in key order, one row of JSON text per fetch,
 * so one pass reads it all.
 */
export function declareCursorSql(
  table: string,
  { all, key }: Pick<PostgresMergeColumns, "all" | "key">,
  cursor: string,
): string {
  return `DECLARE ${cursor} NO SCROLL CURSOR FOR SELECT to_jsonb(batch)::text AS row FROM (SELECT ${all.join(", ")} FROM ${table} ORDER BY ${key.join(", ")}) AS batch`;
}

/** The columns a first pass leaves out, which a second pass writes. */
export function deferredColumns(links: readonly PostgresMergeLink[]): string[] {
  const columns: string[] = [];
  for (const { column, deferred } of links) {
    if (deferred) columns.push(column);
  }
  return columns;
}

/**
 * Records each row of a page in the table's id map, by the target row its key
 * finds. `rows` is the page as `translatedRowsSql` reads it. Undefined when
 * nothing points at the table.
 */
export function fillMapSql(
  { columns, map, name }: PostgresMergeTable,
  rows: string,
): string | undefined {
  if (map === undefined) return undefined;
  const [id = ""] = columns.primary;
  const matching: string[] = [];
  for (const column of columns.key) {
    matching.push(
      columns.nullable.includes(column)
        ? `t.${column} IS NOT DISTINCT FROM s.${column}`
        : `t.${column} = s.${column}`,
    );
  }
  return `INSERT INTO ${map} (source_id, target_id) SELECT s.${id}, t.${id} FROM (${rows}) AS s JOIN ${name} AS t ON ${matching.join(" AND ")} WHERE true ON CONFLICT DO NOTHING`;
}

/** Quotes one identifier, doubling any quote inside it. */
export function quoteIdentifier(identifier: string): string {
  return `"${identifier.replaceAll('"', '""')}"`;
}

/**
 * The SQL that writes one deferred reference of a page of source rows
 * (`$1`, JSON text) once every table has its ids in the maps. It returns, per row
 * it changed, whether the first pass had already written that row.
 */
export function refreshSql(
  { columns, map: own = "", name }: PostgresMergeTable,
  { column, map }: PostgresMergeLink,
): string {
  const [id = ""] = columns.primary;
  // `xmin` is this transaction's id only while the merge opens no nested
  // transaction: one would stamp rows with another id and break the count.
  return `WITH todo AS (SELECT t.${id} AS id, mp.target_id AS parent, (t.xmin = pg_current_xact_id()::xid) AS touched FROM jsonb_populate_recordset(NULL::${name}, $1::jsonb) AS s JOIN ${own} AS ms ON ms.source_id = s.${id} JOIN ${name} AS t ON t.${id} = ms.target_id LEFT JOIN ${map} AS mp ON mp.source_id = s.${column} WHERE t.${column} IS DISTINCT FROM mp.target_id), changed AS (UPDATE ${name} AS target SET ${column} = todo.parent FROM todo WHERE target.${id} = todo.id RETURNING todo.touched) SELECT touched FROM changed`;
}

/**
 * A page's rows (`$1`, JSON text) as the target will hold them: each
 * translated column carries the target's id of the parent row, and the rest
 * are as the source has them.
 */
export function translatedRowsSql({
  columns,
  links,
  name,
}: PostgresMergeTable): string {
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

/** The SQL that finds a page's values of a link's column that have no row in its map. */
export function unresolvedSql(
  table: string,
  { column, map }: PostgresMergeLink,
): string {
  return `SELECT DISTINCT p.${column}::text AS value FROM jsonb_populate_recordset(NULL::${table}, $1::jsonb) AS p LEFT JOIN ${map} AS m ON m.source_id = p.${column} WHERE p.${column} IS NOT NULL AND m.source_id IS NULL LIMIT 5`;
}

/**
 * Inserts a page of rows (`$1`, JSON text), or updates the row with the same
 * key when a value differs. A matched row keeps its primary key, and a key
 * that points at a merged parent holds the parent's id in the target. `rows`
 * is the page as `translatedRowsSql` reads it.
 */
export function upsertBatchSql(
  { columns: { all, key, primary }, links, name }: PostgresMergeTable,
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
    if (key.includes(column) || primary.includes(column)) continue;
    assignments.push(`${column} = EXCLUDED.${column}`);
    current.push(`target.${column}::text`);
    incoming.push(`EXCLUDED.${column}::text`);
  }
  const conflict =
    assignments.length === 0
      ? "DO NOTHING"
      : `DO UPDATE SET ${assignments.join(", ")} WHERE (${current.join(", ")}) IS DISTINCT FROM (${incoming.join(", ")})`;

  return `INSERT INTO ${name} AS target (${written.join(", ")}) OVERRIDING SYSTEM VALUE SELECT ${written.join(", ")} FROM (${rows}) AS s ON CONFLICT (${key.join(", ")}) ${conflict} RETURNING (xmax = 0) AS inserted`;
}

// 🔏 Private Functions
//
// None: a private helper would add a frame the call-depth gate has no room for.
