// 🏷️ Types

import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlEntity, QuerySqlMap } from "../../query-sql.types";

/** What reading a map's entities needs. */
export interface EntityContext {
  readonly binder: QuerySqlBinder;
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

/** An attribute's entities. */
export interface QuerySqlEntities {
  readonly entity: QuerySqlEntity;

  /** Them as records, so that properties filter and sort as attributes do. */
  readonly records: QuerySqlMap;
}
