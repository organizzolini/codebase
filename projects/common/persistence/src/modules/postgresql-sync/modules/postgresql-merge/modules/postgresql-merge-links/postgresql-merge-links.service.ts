import { Injectable } from "@nestjs/common";

import {
  POSTGRES_MERGE_FETCH_SCHEMA,
  PostgresMergeError,
} from "../../postgresql-merge.constants";
import { PostgresqlMergeSqlService } from "../postgresql-merge-sql/postgresql-merge-sql.service";

import {
  compositeForeignKeyMessage,
  POSTGRES_MERGE_FOREIGN_KEYS_SCHEMA,
  POSTGRES_MERGE_FOREIGN_KEYS_SQL,
  POSTGRES_MERGE_PARENT_CHILD_SCHEMA,
  POSTGRES_MERGE_PARENT_CHILD_SQL,
} from "./postgresql-merge-links.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type {
  PostgresMergeLink,
  PostgresMergeQueries,
  PostgresMergeTable,
} from "../../postgresql-merge.types";
import type {
  PostgresMergeForeignKey,
  PostgresMergeLinkContext,
  PostgresMergeLinkInput,
  PostgresMergeParent,
  PostgresMergeParentChild,
} from "./postgresql-merge-links.types";

/**
 * Links a merge's tables through their foreign keys: finds the keys a merge
 * translates, gives each parent an id map, and orders the tables parents first.
 * Each public method calls helpers, and those call none.
 */
@Injectable()
export class PostgresqlMergeLinksService {
  // 🏗 Dependency Injection

  constructor(private readonly sql: PostgresqlMergeSqlService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Creates the table's id map in the target, empty. */
  private async createMap(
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
   * The selected tables' keys closing a cycle; a checked one only where no other key breaks it.
   */
  private cyclicKeys(
    keys: readonly PostgresMergeForeignKey[],
    tables: readonly PostgresMergeTable[],
  ): Set<PostgresMergeForeignKey> {
    const selected = new Set(tables.map(({ table }) => table));
    const selectedKeys = keys.filter(
      ({ child, parent }) =>
        child !== parent && selected.has(child) && selected.has(parent),
    );
    const cyclic = new Set<PostgresMergeForeignKey>();
    for (const foreign of selectedKeys) {
      const reached = new Set([foreign.parent]);
      for (const table of reached) {
        for (const { checked, child, nullable, parent } of selectedKeys) {
          const counts = !foreign.checked || checked || !nullable;
          if (child === table && counts) reached.add(parent);
        }
      }
      if (reached.has(foreign.child)) cyclic.add(foreign);
    }
    return cyclic;
  }

  /** The links of `entry`: its foreign keys to a parent that has an id map. */
  private linksOf(
    { columns, table }: PostgresMergeTable,
    { cyclic, keys, maps }: PostgresMergeLinkContext,
  ): PostgresMergeLink[] {
    const links: PostgresMergeLink[] = [];
    for (const foreign of keys) {
      const map = maps.get(foreign.parent);
      if (foreign.child !== table || map === undefined) continue;
      links.push({
        column: foreign.child_column,
        // It may point at a row no page has written yet. A checked self-reference
        // is not deferred, since the check may refuse the NULL: its rows are read parents first.
        deferred:
          ((foreign.parent === table && !foreign.checked) ||
            cyclic.has(foreign)) &&
          foreign.nullable &&
          columns.primary.length === 1 &&
          !columns.matchKey.includes(foreign.child_column),
        map,
        parent: foreign.parent,
      });
    }
    return links;
  }

  /** A temporary id map for each parent a key is translated to, and each child of a cycle. */
  private mapsOf(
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

  /** The index of the first table with no parent still waiting, else the first. */
  private nextIndex(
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

  /** Looks up in the target the rows of `parent` that `link` points to in the source. */
  private async readParents(
    { source, target }: PostgresMergeQueries,
    { child, link, parent }: PostgresMergeParent,
  ): Promise<void> {
    const [id = ""] = parent.columns.primary;
    // Only the parents of the rows the child copies.
    const children =
      child.limit === undefined
        ? `${child.name} AS c`
        : `(SELECT * FROM ${child.name} WHERE ${child.limit}) AS c`;
    const [found] = POSTGRES_MERGE_FETCH_SCHEMA.parse(
      await source(
        `SELECT coalesce(jsonb_agg(to_jsonb(p)), '[]'::jsonb)::text AS row FROM ${parent.name} AS p WHERE p.${id} IN (SELECT DISTINCT c.${link.column} FROM ${children} WHERE c.${link.column} IS NOT NULL)`,
      ),
    );
    const fill = this.sql.fillMapSql(
      parent,
      this.sql.translatedRowsSql(parent),
    );
    if (found !== undefined && fill !== undefined) {
      await target(fill, [found.row]);
    }
  }

  /**
   * The translatable foreign keys: one column to a known one-column primary key.
   * @throws PostgresMergeError for a composite key.
   */
  private translatableKeys({
    keys,
    parents,
    tables,
  }: PostgresMergeLinkInput): PostgresMergeForeignKey[] {
    const translatable: PostgresMergeForeignKey[] = [];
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
        translatable.push(foreign);
        mapped.add(foreign.parent);
      }
    }
    for (const foreign of keys) {
      if (foreign.width > 1 && mapped.has(foreign.parent)) {
        throw new PostgresMergeError(compositeForeignKeyMessage(foreign));
      }
    }
    return translatable;
  }

  /** `tables`, each with its id map and the links its foreign keys translate through. */
  private withLinks(
    tables: readonly PostgresMergeTable[],
    context: PostgresMergeLinkContext,
  ): PostgresMergeTable[] {
    const linked: PostgresMergeTable[] = [];
    for (const entry of tables) {
      linked.push({
        ...entry,
        links: this.linksOf(entry, context),
        map: context.maps.get(entry.table),
      });
    }
    return linked;
  }

  // 🌎 Public Methods

  /**
   * The single-column foreign keys of `tables`, and the parents they reference
   * that are not among `tables`: those are looked up, never merged.
   */
  async foreignKeysOf(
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

  /** Links each table to its parents' id maps, created as temporary tables and filled for read-only parents. */
  async linkTables(
    { source, target }: PostgresMergeQueries,
    { keys, parents, tables }: PostgresMergeLinkInput,
  ): Promise<PostgresMergeTable[]> {
    const translatable = this.translatableKeys({ keys, parents, tables });
    const cyclic = this.cyclicKeys(translatable, tables);
    const maps = this.mapsOf(translatable, cyclic);
    const linked = this.withLinks(tables, {
      cyclic,
      keys: translatable,
      maps,
    });

    for (const entry of linked) await this.createMap(target, entry);
    for (const parent of parents) {
      await this.createMap(target, { ...parent, map: maps.get(parent.table) });
    }
    for (const child of linked) {
      for (const link of child.links) {
        const parent = parents.find(({ table }) => table === link.parent);
        if (parent === undefined) continue;
        await this.readParents(
          { source, target },
          { child, link, parent: { ...parent, map: maps.get(parent.table) } },
        );
      }
    }
    return linked;
  }

  /**
   * `tables` with each parent before its children, else in the given order; a
   * cycle keeps its given order after the rest.
   */
  orderParentsFirst(
    tables: readonly string[],
    pairs: readonly PostgresMergeParentChild[],
  ): string[] {
    const parentsOf = new Map<string, Set<string>>();
    for (const { child, parent } of pairs) {
      parentsOf.set(child, (parentsOf.get(child) ?? new Set()).add(parent));
    }

    const ordered: string[] = [];
    const remaining = [...tables];
    const waiting = new Set(tables);

    while (remaining.length > 0) {
      const picked = remaining.splice(
        this.nextIndex(remaining, parentsOf, waiting),
        1,
      );
      ordered.push(...picked);
      for (const table of picked) waiting.delete(table);
    }
    return ordered;
  }

  /** The tables with parents first, by the foreign keys the target holds. */
  async orderTables(
    query: PostgresQuery,
    details: readonly PostgresMergeTable[],
  ): Promise<PostgresMergeTable[]> {
    const pairs = POSTGRES_MERGE_PARENT_CHILD_SCHEMA.parse(
      await query(POSTGRES_MERGE_PARENT_CHILD_SQL, [
        details.map(({ name }) => name),
      ]),
    );
    const order = this.orderParentsFirst(
      details.map(({ table }) => table),
      this.withoutDeferred(pairs, details),
    );
    return details.toSorted(
      (left, right) => order.indexOf(left.table) - order.indexOf(right.table),
    );
  }

  /** `pairs` less those whose every key is deferred. */
  withoutDeferred(
    pairs: readonly PostgresMergeParentChild[],
    tables: readonly PostgresMergeTable[],
  ): PostgresMergeParentChild[] {
    const deferred = new Map<string, number>();
    const counts = new Map<string, number>();
    for (const { links, table } of tables) {
      for (const link of links) {
        const pair = `${table} ${link.parent}`;
        if (link.deferred) deferred.set(pair, (deferred.get(pair) ?? 0) + 1);
      }
    }
    for (const { child, parent } of pairs) {
      const pair = `${child} ${parent}`;
      counts.set(pair, (counts.get(pair) ?? 0) + 1);
    }
    return pairs.filter(
      ({ child, parent }) =>
        (deferred.get(`${child} ${parent}`) ?? 0) <
        (counts.get(`${child} ${parent}`) ?? 0),
    );
  }
}
