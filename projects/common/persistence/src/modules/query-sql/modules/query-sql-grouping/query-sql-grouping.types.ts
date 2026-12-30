// 🏷️ Types

import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlMap, QuerySqlMeasure } from "../../query-sql.types";

/** What a level's headings are compiled from. */
export interface GroupingContext {
  readonly binder: QuerySqlBinder;

  /** What the records kept match. */
  readonly condition: string;

  readonly map: QuerySqlMap;

  /** The metrics' measures, each once. */
  readonly measures: readonly QuerySqlMeasure[];
}

/** One row per heading, before metrics and paging. */
export interface HeadedSql {
  /** Common table expressions, the last `"headed"`: slug, rank, count, measures. */
  readonly clauses: readonly string[];

  /** The kept records' number: a `select` list and its `from`. */
  readonly items: string;
}

/** What an attribute's headings are joined to records from. */
export interface HeadingContext {
  /** The name the headings are joined as, as SQL. */
  readonly alias: string;

  readonly binder: QuerySqlBinder;

  /** Its `items` are the records to head. */
  readonly map: QuerySqlMap;
}

/** The one key that heads a record, and how it is written. */
export interface HeadingKey {
  /** The key's `collate` clause, or nothing. */
  readonly collation: string;

  /** The key's term over a record. */
  readonly key: string;

  /** A key's term as its slug. */
  readonly slug: (key: string) => string;
}

/** The headings each record falls under, a row for each. */
export interface HeadingSql {
  /** What follows the records' `from`, or nothing. */
  readonly join: string;

  /** The term ordering the heading, null under none. */
  readonly rank: string;

  /** The heading's slug, null under none. */
  readonly slug: string;
}
