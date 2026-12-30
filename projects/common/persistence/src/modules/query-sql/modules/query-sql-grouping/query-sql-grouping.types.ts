// 🏷️ Types

import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlMap, QuerySqlMeasure } from "../../query-sql.types";
import type { QuerySqlKept } from "../query-sql-filtering/query-sql-filtering.types";

/** What a facet's headings are compiled from. */
export interface GroupingContext {
  readonly binder: QuerySqlBinder;

  /** The records kept, by path. */
  readonly kept: QuerySqlKept;

  readonly map: QuerySqlMap;

  /** The metrics' measures, each once. */
  readonly measures: readonly QuerySqlMeasure[];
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

/** The properties read for each heading, both parts empty for none. */
export interface PropertiesSql {
  /** The result's columns, one a property. */
  readonly columns: readonly string[];

  /** What joins at most one entity to each heading, `p`. */
  readonly join: string;
}
