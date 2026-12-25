import type { QuerySqlStorage } from "@codebase/persistence";

// 🏷️ Types

/** What one pass over the links reads, and where each attribute lands. */
export interface MeandersPass {
  /** The pass's column of each thing read, per meander. */
  readonly aggregates: string[];
  /** Each wanted attribute row's columns. */
  readonly columns: string[];
  readonly storages: Map<string, QuerySqlStorage>;
  /** The attribute rows wanted. */
  readonly wanted: string[];
}
