import { Injectable } from "@nestjs/common";

import { PostgresMergeError } from "../../postgresql-merge.constants";

import {
  emptyFilterMessage,
  limitCycleMessage,
  POSTGRES_MERGE_LIMIT_KEYS_SCHEMA,
  POSTGRES_MERGE_LIMIT_KEYS_SQL,
  skippedFilterMessage,
} from "./postgresql-merge-limits.constants";

import type { PostgresQuery } from "../../../../../postgresql-utilities/postgresql-utilities.types";
import type { PostgresMergeTable } from "../../postgresql-merge.types";
import type {
  PostgresMergeLimitInput,
  PostgresMergeLimitKey,
} from "./postgresql-merge-limits.types";

/**
 * Says which source rows each table copies under `--filter`: those meeting its
 * own condition whose parents are copied too. A null key leaves a row in.
 * Each public method calls helpers, and those call none.
 */
@Injectable()
export class PostgresqlMergeLimitsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Refuses filters on tables outside the sync, or that match nothing.
   * @throws PostgresMergeError.
   */
  private async checkFilters(
    query: PostgresQuery,
    { filters, tables }: PostgresMergeLimitInput,
  ): Promise<void> {
    for (const [table, condition] of filters) {
      const found = tables.find((entry) => entry.table === table);
      if (found === undefined) {
        throw new PostgresMergeError(skippedFilterMessage(table));
      }
      // The newline ends a trailing `--` comment before the parenthesis closes.
      const rows = await query(
        `SELECT 1 AS found FROM ${found.name} WHERE (${condition}\n) LIMIT 1`,
      );
      if (rows.length === 0) {
        throw new PostgresMergeError(emptyFilterMessage(table, condition));
      }
    }
  }

  /** One chain of keys: a semi-join to kept rows, or, with a nullable key, an anti-join to left-out ones. */
  private clauseOf(
    child: string,
    path: readonly PostgresMergeLimitKey[],
    { filters, tables }: PostgresMergeLimitInput,
  ): string {
    const names = new Map(tables.map(({ name, table }) => [table, name]));
    const kept = path.every((key) => key.not_null);
    const from: string[] = [];
    const on: string[] = [];
    for (const [index, key] of path.entries()) {
      const alias = `l${String(index + 1)}`;
      const below =
        index === 0 ? (names.get(child) ?? "") : `l${String(index)}`;
      // Only the last table's condition: bare names in it stay inside its subquery.
      from.push(
        index === path.length - 1
          ? `(SELECT ${key.parent_columns.join(", ")} FROM ${names.get(key.parent) ?? ""} WHERE (${filters.get(key.parent) ?? ""}\n)${kept ? "" : " IS NOT TRUE"}) AS ${alias}`
          : `${names.get(key.parent) ?? ""} AS ${alias}`,
      );
      for (const [position, column] of key.parent_columns.entries()) {
        on.push(
          `${alias}.${column} = ${below}.${key.child_columns[position] ?? ""}`,
        );
      }
    }
    return `${kept ? "" : "NOT "}EXISTS (SELECT 1 FROM ${from.join(", ")} WHERE ${on.join(" AND ")})`;
  }

  /** The filtered tables and every table below them. */
  private limitedBy(
    keys: readonly PostgresMergeLimitKey[],
    filtered: readonly string[],
  ): Set<string> {
    const limited = new Set(filtered);
    for (const table of limited) {
      for (const { child, parent } of keys) {
        if (parent === table) limited.add(child);
      }
    }
    return limited;
  }

  /** Every chain of keys from `table` up to a filtered table. */
  private pathsFrom(
    table: string,
    keys: readonly PostgresMergeLimitKey[],
    {
      filters,
      limited,
    }: {
      filters: ReadonlyMap<string, string>;
      limited: ReadonlySet<string>;
    },
  ): PostgresMergeLimitKey[][] {
    const paths: PostgresMergeLimitKey[][] = [];
    const pending = [{ path: [] as PostgresMergeLimitKey[], table }];
    for (const step of pending) {
      for (const key of keys) {
        if (key.child !== step.table || !limited.has(key.parent)) continue;
        const path = [...step.path, key];
        if (filters.has(key.parent)) paths.push(path);
        pending.push({ path, table: key.parent });
      }
    }
    return paths;
  }

  /**
   * Refuses keys among the limited tables that lead a table back to itself.
   * @throws PostgresMergeError naming the cycle.
   */
  private refuseCycles(
    keys: readonly PostgresMergeLimitKey[],
    limited: ReadonlySet<string>,
  ): void {
    const above = new Map<string, Set<string>>();
    for (const table of limited) {
      const reached = new Set<string>();
      const pending = [table];
      for (const current of pending) {
        for (const { child, parent } of keys) {
          if (child !== current || !limited.has(parent)) continue;
          if (!reached.has(parent)) pending.push(parent);
          reached.add(parent);
        }
      }
      above.set(table, reached);
    }

    for (const [table, reached] of above) {
      if (!reached.has(table)) continue;
      const cycle = [...reached].filter((other) =>
        above.get(other)?.has(table),
      );
      throw new PostgresMergeError(limitCycleMessage(cycle.toSorted()));
    }
  }

  // 🌎 Public Methods

  /**
   * `tables`, each limited table with the condition its source rows must meet.
   * @throws PostgresMergeError for a filter that cannot apply, or a cycle.
   */
  async limitTables(
    query: PostgresQuery,
    input: PostgresMergeLimitInput,
  ): Promise<PostgresMergeTable[]> {
    const { filters, tables } = input;
    await this.checkFilters(query, input);
    const keys = POSTGRES_MERGE_LIMIT_KEYS_SCHEMA.parse(
      await query(POSTGRES_MERGE_LIMIT_KEYS_SQL, [
        tables.map(({ name }) => name),
      ]),
    );
    const limited = this.limitedBy(keys, [...filters.keys()]);
    this.refuseCycles(keys, limited);

    const result: PostgresMergeTable[] = [];
    for (const entry of tables) {
      if (!limited.has(entry.table)) {
        result.push(entry);
        continue;
      }
      const own = filters.get(entry.table);
      const clauses = own === undefined ? [] : [`(${own}\n)`];
      for (const path of this.pathsFrom(entry.table, keys, {
        filters,
        limited,
      })) {
        clauses.push(this.clauseOf(entry.table, path, input));
      }
      result.push({ ...entry, limit: clauses.join(" AND ") });
    }
    return result;
  }
}
