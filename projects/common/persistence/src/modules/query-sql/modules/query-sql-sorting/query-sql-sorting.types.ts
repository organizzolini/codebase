// 🏷️ Types

import type { EntityContext } from "../query-sql-entity/query-sql-entity.types";

/** What writing a page's sort terms needs. */
export interface SortingContext extends EntityContext {
  /** Each sorted property's term over its joined entity. */
  readonly properties?: ReadonlyMap<string, string>;
}
