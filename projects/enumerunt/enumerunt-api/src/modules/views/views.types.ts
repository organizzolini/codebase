import type { QueryInputValue } from "@codebase/interface";

// 🏷️ Types

/** A preset view: a named query kept as code. */
export interface View {
  readonly name: string;
  readonly note: string;

  /** The strips the view fills; a query's own strips override them. */
  readonly query: ViewQuery;
  readonly slug: string;
}

/** The strips of a query a view may preset. */
export type ViewQuery = Partial<
  Pick<QueryInputValue, "filtering" | "selecting" | "sorting">
> & { grouping: NonNullable<QueryInputValue["grouping"]> };
