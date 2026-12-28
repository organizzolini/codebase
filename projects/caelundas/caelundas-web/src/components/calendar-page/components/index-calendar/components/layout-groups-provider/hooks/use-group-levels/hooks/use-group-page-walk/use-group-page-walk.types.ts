import type {
  GroupPageRead,
  GroupPagesOptions,
  OpenGroupCallQuery,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type { QueryClient } from "@tanstack/react-query";

// 🏷️ Types

/**
 * What groupPageWalk gives.
 */
export interface UseGroupPageWalkResult {
  /**
   * Reads groups beneath each parent, opening some levels.
   */
  findGroupPages: (
    client: QueryClient,
    query: OpenGroupCallQuery,
    options: GroupPagesOptions,
  ) => Promise<GroupPageRead[]>;
  /**
   * The ids of the groups a read opened.
   */
  readOpened: (pages: readonly GroupPageRead[]) => string[];
}
