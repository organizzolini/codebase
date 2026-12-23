// 🏷️ Types

/** What a slider row shows and writes. */
export interface UseQueryOptionSliderResult {
  /**
   * Holds the number a drag reaches, writing it when a new step.
   */
  onChange: (next: number | readonly number[]) => void;
  /**
   * The number the slider is at: the drag's, else the input's.
   */
  shown: number;
}
