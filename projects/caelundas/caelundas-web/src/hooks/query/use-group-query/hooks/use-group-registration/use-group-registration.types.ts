import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { LayoutGroupsAction } from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.types";
import type { GroupLevelsQuery } from "../../../../query-data/use-group-levels/use-group-levels.types";

// 🏷️ Types

/**
 * The groups loaded, the read they came from, and where to tell the state.
 */
export interface UseGroupRegistrationProperties {
  /** Sends an action to the state of the open groups. */
  dispatch: (action: LayoutGroupsAction) => void;
  /** The groups loaded at the top, with the levels read beneath them. */
  groups: readonly LoadedGroup[];
  /** What the groups were read by: a different read starts over. */
  query: GroupLevelsQuery;
}
