// 🏷️ Types

import type { QuerySqlBinder } from "../../query-sql.entities";
import type { QuerySqlSortKey } from "../../query-sql.types";
import type { EntityJoin } from "../query-sql-properties/query-sql-properties.types";

/** What a page's statement selects. */
export interface SelectedSql {
  /** What `"sorting"` selects. */
  readonly columns: readonly string[];

  /** The joins following `"sorting"` as `s` in the final select. */
  readonly joins: readonly string[];

  readonly keys: readonly QuerySqlSortKey[];

  /** The final select's own columns and properties. */
  readonly read: readonly string[];
}

/** What selecting a page's terms needs. */
export interface SelectingContext {
  readonly binder: QuerySqlBinder;

  /** The term of a record's id. */
  readonly id: string;

  /** The entities of the properties shown. */
  readonly shown: readonly EntityJoin[];
}
