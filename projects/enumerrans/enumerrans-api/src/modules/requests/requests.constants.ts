import { queryInputSchema } from "@codebase/interface";

// 🔐 Private Constants

// 🔑 Public Constants

// The server leaves DuckLake at 1 thread, which keeps its other sessions small.
/** About a third faster than one; heavy filters need two CPUs. */
export const ANALYTICAL_QUERY_SETTINGS = { threads: 2 } as const;

/** The sort slug that orders headings by their count. */
export const COUNT_SORT = "count";

/** The query a reader may send, within the shared limits. */
export const QUERY_SCHEMA: ReturnType<typeof queryInputSchema> =
  queryInputSchema();

/** The value for numbers fitting no child or bucket. */
export const OTHER = "other";

/** The sort slug that orders members by their own value. */
export const VALUE_SORT = "value";
