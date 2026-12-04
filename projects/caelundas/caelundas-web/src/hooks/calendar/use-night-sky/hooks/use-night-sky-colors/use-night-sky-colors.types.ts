// 🏷️ Types

/**
 * Normalizes a hexadecimal color.
 */
export interface UseNightSkyColorsResult {
  /**
   * Reads a three or six digit hexadecimal color as lowercase `#rrggbb`.
   */
  normalizeHexadecimalColor: (value: unknown, fallback: string) => string;
  // TODO: Declare what the hook returns.
}
