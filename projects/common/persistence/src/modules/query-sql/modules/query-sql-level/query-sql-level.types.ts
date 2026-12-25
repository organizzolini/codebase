// 🏷️ Types

import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlMap, QuerySqlMeasure } from "../../query-sql.types";

/** One row per heading, before metrics and paging. */
export interface HeadedSql {
  /** Common table expressions, the last `"headed"`: slug, rank, count, measures. */
  readonly clauses: readonly string[];

  /** The kept records' number: a `select` list and its `from`. */
  readonly items: string;
}

/** How a grouped key is ordered and written. */
export interface KeyWriting {
  /** The key's `collate` clause, or nothing. */
  readonly collation: string;

  /** The key's term as its slug. */
  readonly slug: (key: string) => string;
}

/** What a level's headings are compiled from. */
export interface LevelContext {
  readonly binder: QuerySqlBinder;

  /** What the records kept match. */
  readonly condition: string;

  /** The chosen headings, each once. */
  readonly headings: readonly string[];

  readonly map: QuerySqlMap;

  /** The metrics' measures, each once. */
  readonly measures: readonly QuerySqlMeasure[];
}
