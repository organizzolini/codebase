// 🏷️ Types

/** The display's repeats. */
export interface UseRepeatsResult {
  /** Read repeats. */
  readRepeats: (display: readonly string[]) => number;
  /** Makes the display. */
  toDisplay: (display: readonly string[], repeats: number) => string[];
}
