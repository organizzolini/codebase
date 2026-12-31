import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type {
  SkyfieldDrawn,
  SkyfieldProjected,
} from "../use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldCameraGesture,
  SkyfieldCameraPose,
  SkyfieldDetailsSnapshot,
  SkyfieldDrawnPose,
  SkyfieldEquatorialPoint,
} from "../use-skyfield/skyfield.types";

// 🏷️ Types

/**
 * What useSkyfieldStore returns.
 */
export interface UseSkyfieldStoreResult {
  /**
   * A star's position by Hipparcos number.
   */
  findSkyfieldStar: (
    hipparcosNumber: number,
  ) => SkyfieldEquatorialPoint | undefined;
  /**
   * The empty snapshot for server rendering.
   */
  getEmptySkyfieldDetails: () => SkyfieldDetailsSnapshot;
  /**
   * No events, for server rendering.
   */
  getEmptySkyfieldEvents: () => readonly CalendarEventRecord[];
  /**
   * The latest almanac snapshot.
   */
  getSkyfieldAlmanac: () => SkyfieldAlmanacSnapshot;
  /**
   * Where the camera last was.
   */
  getSkyfieldCameraPose: () => SkyfieldDrawnPose | undefined;
  /**
   * The loaded bodies and constellations.
   */
  getSkyfieldDetails: () => SkyfieldDetailsSnapshot;
  /**
   * What the canvas draws, if anything.
   */
  getSkyfieldDrawing: () => SkyfieldDrawn | undefined;
  /**
   * The calendar events loaded for the layout.
   */
  getSkyfieldEvents: () => readonly CalendarEventRecord[];
  /**
   * The mark the pointer brightens.
   */
  getSkyfieldHighlight: () => string | undefined;
  /**
   * What the canvas last drew.
   */
  getSkyfieldProjection: () => SkyfieldProjected | undefined;
  /**
   * Previews the camera during a gesture.
   */
  publishLiveSkyfieldCamera: (
    pose: Readonly<SkyfieldCameraPose>,
    gesture?: SkyfieldCameraGesture,
  ) => void;
  /**
   * Stores a scanned almanac.
   */
  publishSkyfieldAlmanac: (almanac: SkyfieldAlmanacSnapshot) => void;
  /**
   * Records where the camera is.
   */
  publishSkyfieldCameraPose: (pose?: Readonly<SkyfieldDrawnPose>) => void;
  /**
   * Stores fresh bodies and constellations.
   */
  publishSkyfieldDetails: (snapshot: SkyfieldDetailsSnapshot) => void;
  /**
   * Hands the canvas a new drawing.
   */
  publishSkyfieldDrawing: (drawing?: SkyfieldDrawn) => void;
  /**
   * Stores fresh calendar events.
   */
  publishSkyfieldEvents: (events: readonly CalendarEventRecord[]) => void;
  /**
   * Brightens a hovered mark, or none.
   */
  publishSkyfieldHighlight: (highlight?: string) => void;
  /**
   * Records what the canvas drew.
   */
  publishSkyfieldProjection: (projection?: SkyfieldProjected) => void;
  /**
   * Subscribes to live camera previews.
   */
  subscribeLiveSkyfieldCamera: (
    listener: (
      pose: SkyfieldCameraPose,
      gesture?: SkyfieldCameraGesture,
    ) => void,
  ) => () => void;
  /**
   * Subscribes to almanac snapshots.
   */
  subscribeSkyfieldAlmanac: (listener: () => void) => () => void;
  /**
   * Subscribes to camera poses.
   */
  subscribeSkyfieldCameraPose: (listener: () => void) => () => void;
  /**
   * Subscribes to loaded details.
   */
  subscribeSkyfieldDetails: (listener: () => void) => () => void;
  /**
   * Subscribes to new drawings.
   */
  subscribeSkyfieldDrawing: (listener: () => void) => () => void;
  /**
   * Subscribes to calendar events.
   */
  subscribeSkyfieldEvents: (listener: () => void) => () => void;
  /**
   * Subscribes to the brightened mark.
   */
  subscribeSkyfieldHighlight: (listener: () => void) => () => void;
}
