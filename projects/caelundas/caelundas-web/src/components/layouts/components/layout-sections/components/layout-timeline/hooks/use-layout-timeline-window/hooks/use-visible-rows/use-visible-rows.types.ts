// 🏷️ Types

/**
 * What visible rows gives.
 */
export interface UseVisibleRowsResult {
  /**
   * Reports visible rows once a frame at most, now.
   */
  watchVisibleRows: (
    container: HTMLElement,
    onChange: (visible: null | ReadonlySet<string>) => void,
  ) => () => void;
}
