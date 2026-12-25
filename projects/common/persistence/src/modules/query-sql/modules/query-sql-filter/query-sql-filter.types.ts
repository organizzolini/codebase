// 🏷️ Types

import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlMap, QuerySqlStorage } from "../../query-sql.types";

/** A column attribute's storage. */
export type ColumnStorage = Extract<QuerySqlStorage, { kind: "column" }>;

/** What comparing flags or links needs. */
export interface ValuesContext {
  readonly binder: QuerySqlBinder;
  readonly map: QuerySqlMap;
  readonly storage: Extract<QuerySqlStorage, { kind: "flags" | "link" }>;
}

/** A term, or values a record holds any of, maybe negated. */
export type ValuesPart =
  | string
  | { readonly isNegated: boolean; readonly slugs: readonly string[] };
