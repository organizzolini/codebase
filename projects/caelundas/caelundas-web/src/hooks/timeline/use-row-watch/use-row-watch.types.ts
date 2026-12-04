// 🏷️ Types

/**
 * Watches the timeline's body and reports which rows are in view.
 */
export interface UseRowWatchResult {
  /**
   * Reports visible rows once a frame at most, now and on each scroll or resize, until the returned cleanup runs.
   */
  watchVisibleRows: (
    container: HTMLElement,
    onChange: (visible: null | ReadonlySet<string>) => void,
  ) => () => void;
  // TODO: Declare what the hook returns.
}
