import type { NightSkyInput } from "../../../../../graphql/generated/operations";
import type { CalendarSearch } from "../../../use-calendar-search/calendar-search.types";
import type { FieldOfViewMeasurements } from "../../night-sky.types";
import type {
  NightSkyDrawing,
  NightSkyOverrides,
} from "../../use-night-sky.types";
import type { WindowSize } from "../use-window-size/use-window-size.types";

// 🏷️ Types

/**
 * Reads, checks and draws the night sky's input.
 */
export interface UseNightSkyInputResult {
  /**
   * What to warn of once about a link.
   */
  describeNightSkyProblems: (
    rejectedKeys: readonly string[],
    unknownNames: readonly string[],
  ) => string[];
  /**
   * The names a link asks for that are neither `all`, `zodiac`.
   */
  findUnknownConstellationNames: (names: readonly string[]) => string[];
  /**
   * Whether the window cut the field of view by more than the.
   */
  isFieldOfViewCut: (
    measurements: Readonly<FieldOfViewMeasurements>,
    requestedDegrees: number,
  ) => boolean;
  /**
   * Whether the page asks for reduced motion.
   */
  isReducedMotion: () => boolean;
  /**
   * A constellation's name as a link writes it: lower case, with spaces.
   */
  normalizeConstellationName: (name: string) => string;
  /**
   * A link without the old `sky` spelling of the skyfield keys.
   */
  omitOldSkyKeys: (search: Partial<CalendarSearch>) => Partial<CalendarSearch>;
  /**
   * Reads the backdrop's settings from the link; a key.
   */
  readNightSkyOverrides: (
    search: Readonly<Record<string, unknown>>,
  ) => NightSkyOverrides;
  /**
   * Calls back when the preference changes, in the shape `useSyncExternalStore` subscribes with.
   */
  subscribeToReducedMotion: (onChange: () => void) => () => void;
  /**
   * The link's settings but its opacities, which the page applies.
   */
  toNightSkyDrawing: (overrides: NightSkyOverrides) => NightSkyDrawing;
  /**
   * Writes the backdrop's settings as the API's night sky input.
   */
  toNightSkyInput: (
    overrides: NightSkyDrawing,
    view: Readonly<{ size: WindowSize; still: boolean }>,
  ) => NightSkyInput;
  // TODO: Declare what the hook returns.
}
