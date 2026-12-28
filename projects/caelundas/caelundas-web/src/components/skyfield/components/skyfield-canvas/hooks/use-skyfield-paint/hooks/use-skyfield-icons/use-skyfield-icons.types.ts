// 🏷️ Types

/**
 * What useSkyfieldIcons returns.
 */
export interface UseSkyfieldIconsResult {
  /**
   * An icon's image once loaded.
   */
  loadSkyfieldIcon: (url: string) => HTMLImageElement | undefined;
  /**
   * How many icons have arrived.
   */
  readSkyfieldIconLoads: () => number;
  /**
   * Calls back as icons load.
   */
  subscribeSkyfieldIcons: (listener: () => void) => () => void;
  /**
   * An icon filled with one color.
   */
  tintSkyfieldIcon: (
    image: HTMLImageElement,
    color: string,
    size: number,
  ) => HTMLCanvasElement | undefined;
}
