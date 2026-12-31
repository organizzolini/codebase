// 🏷️ Types

import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlStorage } from "../../query-sql.types";

/** A column attribute's storage. */
export type ColumnStorage = Extract<QuerySqlStorage, { kind: "column" }>;

/** The records kept, once for each opened path they are under. */
export interface QuerySqlKept {
  readonly condition: string;

  /** What follows the records' other joins, or nothing. */
  readonly join: string;

  /** The term of the path's place. */
  readonly path: string;
}

/** What comparing flags or links needs. */
export interface ValuesContext {
  readonly binder: QuerySqlBinder;
  readonly storage: Extract<QuerySqlStorage, { kind: "flags" | "link" }>;
}

/** Values a record holds any of, maybe negated. */
export interface ValuesPart {
  readonly isNegated: boolean;
  readonly slugs: readonly string[];
}
