// 🏷️ Types

/**
 * How a constellation's name is written in a link.
 */
export interface UseConstellationNameResult {
  /**
   * A name as a link writes it: lower case, spaces and hyphens as underscores.
   */
  normalizeConstellationName: (name: string) => string;
}
