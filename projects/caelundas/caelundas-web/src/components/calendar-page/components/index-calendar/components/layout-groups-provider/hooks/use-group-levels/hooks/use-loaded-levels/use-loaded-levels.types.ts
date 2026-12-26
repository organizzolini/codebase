import type {
  LoadedGroup,
  PageData,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsStore,
  LoadedEvents,
} from "../use-group-level-store/calendar-group-tree.types";

// 🏷️ Types

/**
 * What loadedLevels gives.
 */
export interface UseLoadedLevelsResult {
  /**
   * Groups of a level with their loaded subgroups.
   */
  toLoadedGroups: (
    store: GroupLevelsStore,
    parent: string,
    placed?: ReadonlyMap<string, ReadonlyMap<string, LoadedEvents>>,
  ) => LoadedGroup[] | null;
  /**
   * Where each loaded level sits among its pages.
   */
  toPages: (store: GroupLevelsStore) => Map<string, PageData>;
}
