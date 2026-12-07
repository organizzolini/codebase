import {
  collisionSql,
  declareCursorSql,
  deferredColumns,
  fillMapSql,
  refreshSql,
  translatedRowsSql,
  unresolvedSql,
  upsertBatchSql,
} from "./postgresql-merge-sql.utilities";
import {
  compositeKeyMessage,
  keyCollisionMessage,
  POSTGRES_MERGE_FETCH_SCHEMA,
  POSTGRES_MERGE_FOREIGN_KEYS_SCHEMA,
  POSTGRES_MERGE_FOREIGN_KEYS_SQL,
  POSTGRES_MERGE_TOUCHED_SCHEMA,
  POSTGRES_MERGE_UPSERT_SCHEMA,
  POSTGRES_MERGE_VALUES_SCHEMA,
  PostgresMergeError,
  unresolvedReferenceMessage,
} from "./postgresql-merge.constants";

import type { PostgresQuery } from "../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresMergeForeignKey,
  PostgresMergeLink,
  PostgresMergeLinkContext,
  PostgresMergeLinkInput,
  PostgresMergePage,
  PostgresMergePages,
  PostgresMergeParent,
  PostgresMergeQueries,
  PostgresMergeResult,
  PostgresMergeStatements,
  PostgresMergeTable,
  PostgresMergeTableWork,
} from "./postgresql-merge.types";

// 🌎 Public Functions
//
// The call-depth gate leaves four frames under `PostgresqlMergeService.merge`'s
// `transfer`: each exported function calls helpers, and those call none.

/**
 * Writes the table's deferred references, which need every table's ids, and
 * adds the rows that changed to its result.
 */
export async function finishDeferred(
  work: PostgresMergeTableWork,
  result: PostgresMergeResult,
): Promise<PostgresMergeResult> {
  const statements = {
    ...readStatementsOf(work.details, work.cursor),
    ...referenceStatementsOf(work.details),
  };
  const changed = await writeDeferred(work, statements);
  return { ...result, updated: result.updated + changed };
}

/**
 * The single-column foreign keys of `tables`, and the parents they reference
 * that are not among `tables`: those are looked up, never merged.
 */
export async function foreignKeysOf(
  query: PostgresQuery,
  tables: readonly PostgresMergeTable[],
): Promise<{ keys: PostgresMergeForeignKey[]; outside: string[] }> {
  const keys = POSTGRES_MERGE_FOREIGN_KEYS_SCHEMA.parse(
    await query(POSTGRES_MERGE_FOREIGN_KEYS_SQL, [
      tables.map(({ name }) => name),
    ]),
  );
  const selected = new Set(tables.map(({ table }) => table));
  const outside = new Set<string>();
  for (const { parent, width } of keys) {
    if (width === 1 && !selected.has(parent)) outside.add(parent);
  }
  return { keys, outside: [...outside] };
}

/**
 * Gives each table the foreign keys it translates through a parent's id map,
 * creates the maps as temporary tables in the target, and fills those of the
 * parents the merge only reads: every parent row a selected table references,
 * found by its natural key.
 */
export async function linkTables(
  { source, target }: PostgresMergeQueries,
  { keys, parents, tables }: PostgresMergeLinkInput,
): Promise<PostgresMergeTable[]> {
  const usable = usableKeys({ keys, parents, tables });
  const cyclic = cyclicKeys(usable, tables);
  const maps = mapsOf(usable, cyclic);
  const linked = withLinks(tables, {
    cyclic,
    keys: usable,
    maps,
  });

  for (const entry of linked) await createMap(target, entry);
  for (const parent of parents) {
    await createMap(target, { ...parent, map: maps.get(parent.table) });
  }
  for (const child of linked) {
    for (const link of child.links) {
      const parent = parents.find(({ table }) => table === link.parent);
      if (parent === undefined) continue;
      await readParents(
        { source, target },
        { child, link, parent: { ...parent, map: maps.get(parent.table) } },
      );
    }
  }
  return linked;
}

/**
 * Merges one table: reads it from the source a page at a time, translates and
 * upserts each page; its deferred references wait for `finishDeferred`.
 */
export async function mergeRows({
  batchRows,
  cursor,
  details,
  queries,
}: PostgresMergeTableWork): Promise<PostgresMergeResult> {
  const statements = {
    ...readStatementsOf(details, cursor),
    ...referenceStatementsOf(details),
    ...writeStatementsOf(details),
  };
  const counts = { inserted: 0, updated: 0 };

  for await (const page of pagesOf({
    batchRows,
    cursor,
    declare: statements.declare,
    query: queries.source,
  })) {
    await verifyPage({
      page,
      query: queries.target,
      statements,
      table: details.table,
    });
    const written = await upsertPage(queries.target, statements, page);
    counts.inserted += written.inserted;
    counts.updated += written.updated;
  }

  return {
    inserted: counts.inserted,
    table: details.table,
    updated: counts.updated,
  };
}

/**
 * `references` less each pair of tables whose every key is deferred: a table
 * need not wait for a parent it only refers to in a second pass.
 */
export function withoutDeferred(
  references: readonly { child: string; parent: string }[],
  tables: readonly PostgresMergeTable[],
): { child: string; parent: string }[] {
  const deferred = new Map<string, number>();
  const counts = new Map<string, number>();
  for (const { links, table } of tables) {
    for (const link of links) {
      const pair = `${table} ${link.parent}`;
      if (link.deferred) deferred.set(pair, (deferred.get(pair) ?? 0) + 1);
    }
  }
  for (const { child, parent } of references) {
    const pair = `${child} ${parent}`;
    counts.set(pair, (counts.get(pair) ?? 0) + 1);
  }
  return references.filter(
    ({ child, parent }) =>
      (deferred.get(`${child} ${parent}`) ?? 0) <
      (counts.get(`${child} ${parent}`) ?? 0),
  );
}

// 🔏 Private Functions

/** Creates the table's id map in the target, empty. */
async function createMap(
  query: PostgresQuery,
  { columns, map, name }: PostgresMergeTable,
): Promise<void> {
  if (map === undefined) return;
  const [id = ""] = columns.primary;
  await query(
    `CREATE TEMP TABLE ${map} ON COMMIT DROP AS SELECT ${id} AS source_id, ${id} AS target_id FROM ${name} WITH NO DATA`,
  );
  await query(`ALTER TABLE ${map} ADD PRIMARY KEY (source_id)`);
}

/**
 * The keys between two selected tables that close a cycle: the parent leads
 * back to the child through other keys.
 */
function cyclicKeys(
  keys: readonly PostgresMergeForeignKey[],
  tables: readonly PostgresMergeTable[],
): Set<PostgresMergeForeignKey> {
  const selected = new Set(tables.map(({ table }) => table));
  const among = keys.filter(
    ({ child, parent }) =>
      child !== parent && selected.has(child) && selected.has(parent),
  );
  const cyclic = new Set<PostgresMergeForeignKey>();
  for (const foreign of among) {
    const reached = new Set([foreign.parent]);
    for (const table of reached) {
      for (const { child, parent } of among) {
        if (child === table) reached.add(parent);
      }
    }
    if (reached.has(foreign.child)) cyclic.add(foreign);
  }
  return cyclic;
}

/** The ids, or key values, a check found, as text. */
async function findValues(
  query: PostgresQuery,
  sql: string,
  page: string,
): Promise<string[]> {
  const values: string[] = [];
  for (const { value } of POSTGRES_MERGE_VALUES_SCHEMA.parse(
    await query(sql, [page]),
  )) {
    values.push(value);
  }
  return values;
}

/** The links of `entry`: its foreign keys to a parent that has an id map. */
function linksOf(
  { columns, table }: PostgresMergeTable,
  { cyclic, keys, maps }: PostgresMergeLinkContext,
): PostgresMergeLink[] {
  const links: PostgresMergeLink[] = [];
  for (const foreign of keys) {
    const map = maps.get(foreign.parent);
    if (foreign.child !== table || map === undefined) continue;
    links.push({
      column: foreign.child_column,
      // A self-reference or cycle key may point at a row no page has written yet, so it waits.
      deferred:
        (foreign.parent === table || cyclic.has(foreign)) &&
        foreign.nullable &&
        columns.primary.length === 1 &&
        !columns.key.includes(foreign.child_column),
      map,
      parent: foreign.parent,
    });
  }
  return links;
}

/** A temporary id map for each parent a key is translated to, and each child of a cycle. */
function mapsOf(
  keys: readonly PostgresMergeForeignKey[],
  cyclic: ReadonlySet<PostgresMergeForeignKey>,
): Map<string, string> {
  const maps = new Map<string, string>();
  for (const foreign of keys) {
    for (const table of cyclic.has(foreign)
      ? [foreign.parent, foreign.child]
      : [foreign.parent]) {
      if (!maps.has(table)) {
        maps.set(table, `pg_temp.merge_map_${String(maps.size)}`);
      }
    }
  }
  return maps;
}

/** One page of rows from `cursor`, a JSON array of text each, until the table ends. */
async function* pagesOf({
  batchRows,
  cursor,
  declare,
  query,
}: PostgresMergePages): AsyncGenerator<string> {
  await query(declare);
  for (;;) {
    const rows = POSTGRES_MERGE_FETCH_SCHEMA.parse(
      await query(`FETCH FORWARD ${String(batchRows)} FROM ${cursor}`),
    );
    const texts: string[] = [];
    for (const { row } of rows) texts.push(row);
    if (rows.length > 0) yield `[${texts.join(",")}]`;
    if (rows.length < batchRows) break;
  }
  await query(`CLOSE ${cursor}`);
}

/** Looks up in the target the rows of `parent` that `link` references in the source. */
async function readParents(
  { source, target }: PostgresMergeQueries,
  { child, link, parent }: PostgresMergeParent,
): Promise<void> {
  const [id = ""] = parent.columns.primary;
  const [found] = POSTGRES_MERGE_FETCH_SCHEMA.parse(
    await source(
      `SELECT coalesce(jsonb_agg(to_jsonb(p)), '[]'::jsonb)::text AS row FROM ${parent.name} AS p WHERE p.${id} IN (SELECT DISTINCT c.${link.column} FROM ${child.name} AS c WHERE c.${link.column} IS NOT NULL)`,
    ),
  );
  const fill = fillMapSql(parent, translatedRowsSql(parent));
  if (found !== undefined && fill !== undefined) {
    await target(fill, [found.row]);
  }
}

/** The statements that read the table and its deferred references, named after `cursor`. */
function readStatementsOf(
  { columns, links, name }: PostgresMergeTable,
  cursor: string,
): Pick<PostgresMergeStatements, "declare" | "deferred"> {
  return {
    declare: declareCursorSql(name, columns, cursor),
    deferred: declareCursorSql(
      name,
      {
        all: [...columns.primary, ...deferredColumns(links)],
        key: columns.key,
      },
      `${cursor}_deferred`,
    ),
  };
}

/** The statements for the table's translated and deferred references. */
function referenceStatementsOf(
  details: PostgresMergeTable,
): Pick<PostgresMergeStatements, "refreshes" | "unresolved"> {
  const refreshes: string[] = [];
  const unresolved: { link: PostgresMergeLink; sql: string }[] = [];
  for (const link of details.links) {
    if (link.deferred) refreshes.push(refreshSql(details, link));
    else unresolved.push({ link, sql: unresolvedSql(details.name, link) });
  }
  return { refreshes, unresolved };
}

/** Writes a page's deferred references, counting the rows changed that no earlier write touched. */
async function refreshPage(
  query: PostgresQuery,
  refreshes: readonly string[],
  page: string,
): Promise<number> {
  let changed = 0;
  for (const sql of refreshes) {
    for (const { touched } of POSTGRES_MERGE_TOUCHED_SCHEMA.parse(
      await query(sql, [page]),
    )) {
      if (!touched) changed += 1;
    }
  }
  return changed;
}

/** Upserts one page, then records its rows in the table's id map. */
async function upsertPage(
  query: PostgresQuery,
  { fill, upsert }: PostgresMergeStatements,
  page: string,
): Promise<{ inserted: number; updated: number }> {
  const written = POSTGRES_MERGE_UPSERT_SCHEMA.parse(
    await query(upsert, [page]),
  );
  const inserted = written.filter((row) => row.inserted).length;
  if (fill !== undefined) await query(fill, [page]);
  return { inserted, updated: written.length - inserted };
}

/**
 * The foreign keys that can be translated: one column, to a one-column primary
 * key of a known table.
 * @throws PostgresMergeError for a composite key to a parent that has an id map.
 */
function usableKeys({
  keys,
  parents,
  tables,
}: PostgresMergeLinkInput): PostgresMergeForeignKey[] {
  const usable: PostgresMergeForeignKey[] = [];
  const mapped = new Set<string>();
  for (const foreign of keys) {
    const known = [...tables, ...parents].find(
      ({ table }) => table === foreign.parent,
    );
    const { primary } = known?.columns ?? { primary: [] };
    if (
      foreign.width === 1 &&
      primary.length === 1 &&
      primary[0] === foreign.parent_column
    ) {
      usable.push(foreign);
      mapped.add(foreign.parent);
    }
  }
  for (const foreign of keys) {
    if (foreign.width > 1 && mapped.has(foreign.parent)) {
      throw new PostgresMergeError(compositeKeyMessage(foreign));
    }
  }
  return usable;
}

/**
 * Refuses a page that cannot be written: a reference whose parent the target
 * lacks, or a new row whose primary key another row of the target holds.
 * @throws PostgresMergeError.
 */
async function verifyPage({
  page,
  query,
  statements,
  table,
}: PostgresMergePage): Promise<void> {
  for (const { link, sql } of statements.unresolved) {
    const values = await findValues(query, sql, page);
    if (values.length > 0) {
      throw new PostgresMergeError(
        unresolvedReferenceMessage({
          column: link.column,
          parent: link.parent,
          table,
          values,
        }),
      );
    }
  }

  if (statements.collision === undefined) return;
  const clashing = await findValues(query, statements.collision, page);
  if (clashing.length > 0) {
    throw new PostgresMergeError(keyCollisionMessage(table, clashing));
  }
}

/** `tables`, each with its id map and the links its foreign keys translate through. */
function withLinks(
  tables: readonly PostgresMergeTable[],
  context: PostgresMergeLinkContext,
): PostgresMergeTable[] {
  const linked: PostgresMergeTable[] = [];
  for (const entry of tables) {
    linked.push({
      ...entry,
      links: linksOf(entry, context),
      map: context.maps.get(entry.table),
    });
  }
  return linked;
}

/** Writes the deferred references, counting the rows they change. */
async function writeDeferred(
  { batchRows, cursor, queries }: PostgresMergeTableWork,
  statements: Pick<PostgresMergeStatements, "deferred" | "refreshes">,
): Promise<number> {
  let changed = 0;
  if (statements.refreshes.length === 0) return changed;

  for await (const page of pagesOf({
    batchRows,
    cursor: `${cursor}_deferred`,
    declare: statements.deferred,
    query: queries.source,
  })) {
    changed += await refreshPage(queries.target, statements.refreshes, page);
  }
  return changed;
}

/** The statements that write the table's pages. */
function writeStatementsOf(
  details: PostgresMergeTable,
): Pick<PostgresMergeStatements, "collision" | "fill" | "upsert"> {
  const rows = translatedRowsSql(details);
  return {
    collision: collisionSql(details, rows),
    fill: fillMapSql(details, rows),
    upsert: upsertBatchSql(details, rows),
  };
}
