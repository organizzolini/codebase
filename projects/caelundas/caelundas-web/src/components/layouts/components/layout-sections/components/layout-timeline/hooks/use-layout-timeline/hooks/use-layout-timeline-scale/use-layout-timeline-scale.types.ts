// 🏷️ Types

/**
 * The timeline's zoom, its range, and the handler of a zoom change.
 */
export interface UseLayoutTimelineScaleResult {
  /**
   * Takes the zoom the Gantt reports.
   */
  handleZoomChange: (zoom: number) => void;
  /**
   * The zoom at this scale; at rest until one is set.
   */
  zoom: number;
  /**
   * How far the scale zooms: a day further than the rest.
   */
  zoomRange: { max: number; min: number; step: number };
}
