// 🏷️ Types

/**
 * What a slider row shows and writes: the number, and a step of its range.
 */
export interface UseQueryMenuSliderResult {
  /**
   * Holds the number a drag reaches, shown until the link changes.
   */
  onChange: (next: number | readonly number[]) => void;
  /**
   * Writes a step of the range when the drag is released.
   */
  onCommit: (next: number | readonly number[]) => void;
  /**
   * The number the slider is at: the drag's, else the link's.
   */
  shown: number;
}
