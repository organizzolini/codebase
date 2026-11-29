import type { PostgresMergeColumns } from "./postgresql-merge.types";

// 🌎 Utilities

/**
 * `tables` with every parent before the tables that reference it, otherwise in
 * the order given. `references` names `child` and `parent` as `schema.table`.
 * Tables in a reference cycle keep their given order after the rest.
 */
export function orderParentsFirst(
  tables: readonly string[],
  references: readonly { child: string; parent: string }[],
): string[] {
  const parentsOf = new Map<string, Set<string>>();
  for (const { child, parent } of references) {
    parentsOf.set(child, (parentsOf.get(child) ?? new Set()).add(parent));
  }

  const ordered: string[] = [];
  const remaining = [...tables];
  const waiting = new Set(tables);

  while (remaining.length > 0) {
    const [table] = remaining.splice(
      nextIndex(remaining, parentsOf, waiting),
      1,
    );
    if (table !== undefined) {
      ordered.push(table);
      waiting.delete(table);
    }
  }
  return ordered;
}

/** Quotes one identifier, doubling any quote inside it. */
export function quotePostgresIdentifier(identifier: string): string {
  return `"${identifier.replaceAll('"', '""')}"`;
}

/**
 * Reads one page of `table` as JSON text, `$1` rows from offset `$2`, in key
 * order so pages never overlap.
 */
export function readBatchSql(
  table: string,
  { all, key }: PostgresMergeColumns,
): string {
  const columns = all.map((column) => quotePostgresIdentifier(column));
  const order = key.map((column) => quotePostgresIdentifier(column));
  return `SELECT coalesce(jsonb_agg(to_jsonb(batch)), '[]'::jsonb)::text AS rows, count(*)::int AS count FROM (SELECT ${columns.join(", ")} FROM ${table} ORDER BY ${order.join(", ")} LIMIT $1 OFFSET $2) AS batch`;
}

/**
 * Inserts a page of rows, `$1` as JSON text, or updates the row with the same
 * key when a value differs; a row that already matches is left alone. The
 * values are compared as text, which every type has.
 */
export function upsertBatchSql(
  table: string,
  { all, key }: PostgresMergeColumns,
): string {
  const columns = all.map((column) => quotePostgresIdentifier(column));
  const keys = key.map((column) => quotePostgresIdentifier(column));
  const changing = all
    .filter((column) => !key.includes(column))
    .map((column) => quotePostgresIdentifier(column));
  const conflict =
    changing.length === 0
      ? "DO NOTHING"
      : `DO UPDATE SET ${changing.map((column) => `${column} = EXCLUDED.${column}`).join(", ")} WHERE (${changing.map((column) => `target.${column}::text`).join(", ")}) IS DISTINCT FROM (${changing.map((column) => `EXCLUDED.${column}::text`).join(", ")})`;

  return `INSERT INTO ${table} AS target (${columns.join(", ")}) OVERRIDING SYSTEM VALUE SELECT ${columns.join(", ")} FROM jsonb_populate_recordset(NULL::${table}, $1::jsonb) ON CONFLICT (${keys.join(", ")}) ${conflict} RETURNING (xmax = 0) AS inserted`;
}

/** The index of the first table with no parent still waiting, else the first. */
function nextIndex(
  remaining: readonly string[],
  parentsOf: ReadonlyMap<string, ReadonlySet<string>>,
  waiting: ReadonlySet<string>,
): number {
  for (const [index, table] of remaining.entries()) {
    let blocked = false;
    for (const parent of parentsOf.get(table) ?? []) {
      blocked ||= waiting.has(parent);
    }
    if (!blocked) return index;
  }
  return 0;
}
