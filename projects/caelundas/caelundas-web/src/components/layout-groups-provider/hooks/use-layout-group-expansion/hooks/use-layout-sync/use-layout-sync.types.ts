import type { PageData } from "../../../../../../hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type {
  GroupLevelsQuery,
  RegisteredGroup,
  UseGroupLevelsResult,
} from "../../../use-group-levels/use-group-levels.types";
import type { UseLayoutOpenResult } from "../use-layout-open/use-layout-open.types";

// 🏷️ Types

/**
 * What syncs a layout's open groups and page strip with its levels.
 */
export interface UseLayoutSyncProperties {
  /** The groups drawn, and what reads every level of them. */
  levels: Pick<UseGroupLevelsResult, "expandAll" | "pages"> & {
    groups: null | readonly RegisteredGroup[];
  };
  /** Called with where the top level's page stands each time it is read, and not while it is unread. */
  onPageChange?: ((page: PageData) => void) | undefined;
  /** The open groups. */
  open: Pick<UseLayoutOpenResult, "dispatch" | "open" | "state">;
  /** What the levels were read by. */
  query: GroupLevelsQuery;
}

/**
 * What useLayoutSync returns.
 */
export interface UseLayoutSyncResult {
  /** Always absent: the hook only acts, so it has nothing to read. */
  nothing?: never;
  // TODO: Declare what the hook returns.
}
