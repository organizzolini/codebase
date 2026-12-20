// 🏷️ Types

/**
 * What the level icons give.
 */
export interface UseLevelIconsResult {
  /**
   * The icon of each grouping level's field, for a derived field.
   */
  getLevelIcons: (levelsKey: string) => (string | undefined)[];
}
