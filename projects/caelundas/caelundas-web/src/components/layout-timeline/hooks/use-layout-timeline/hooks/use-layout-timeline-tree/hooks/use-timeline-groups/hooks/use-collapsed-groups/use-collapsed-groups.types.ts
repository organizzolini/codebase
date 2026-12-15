// 🏷️ Types

/**
 * The closed group rows and the handler of a toggle of them.
 */
export interface UseCollapsedGroupsResult {
  /**
   * The ids of the group rows to draw closed.
   */
  collapsedGroups: string[];
  /**
   * Takes the closed ids the Gantt reports after a row is toggled.
   */
  onCollapsedGroupsChange: (ids: string[]) => void;
  /**
   * Flips one group row open or closed.
   */
  toggle: (id: string) => void;
}
