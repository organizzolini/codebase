import type { GroupPageRead } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

// 🏷️ Types

/**
 * What a read of the API gives.
 */
export interface UseGroupLevelReadersResult {
  /** Reads one group's first page of events and keeps it. */
  readEvents: (parent: string) => Promise<void>;
  /** Reads the groups beneath parents, the top level for none, keeps the pages and drops the open ids they no longer hold. */
  readLevels: (
    options: Readonly<{ depth: number; page: number; parents: string[] }>,
  ) => Promise<GroupPageRead[]>;
}
