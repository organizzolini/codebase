import type { NavigationOptions } from "../../numbers-page.types";
import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** What the hook opens headings of. */
export interface UseOpenPathsProperties {
  /** Drawn headings' path keys, by their level's path key. */
  drawn: ReadonlyMap<string, readonly string[]>;
  onChange: (next: QueryState, options?: NavigationOptions) => void;
  value: QueryState;
}

/** Changes that keep the open headings within the link. */
export interface UseOpenPathsResult {
  changeQuery: (next: QueryState, options?: NavigationOptions) => void;
  collapseAll: (level: number) => void;
  expandAll: (level: number) => void;
  /** Why not every heading asked for is open. */
  notice: string | undefined;
}
