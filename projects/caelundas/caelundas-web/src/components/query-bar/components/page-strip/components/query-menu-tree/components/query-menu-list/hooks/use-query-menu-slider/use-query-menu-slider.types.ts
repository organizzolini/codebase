// 🏷️ Types

/**
 * What a slider row shows and writes.
 */
export interface UseQueryMenuSliderResult {
  /**
   * Holds the number a drag reaches and writes it when it is a new step.
   */
  onChange: (next: number | readonly number[]) => void;
  /**
   * The number the slider is at: the drag's, else the link's.
   */
  shown: number;
}
