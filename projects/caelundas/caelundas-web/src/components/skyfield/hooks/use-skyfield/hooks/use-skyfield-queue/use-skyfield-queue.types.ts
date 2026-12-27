import type { SkyfieldInput } from "../../../../../../graphql/generated/operations";
import type { UseSkyfieldPlaybackResult } from "../../../../components/layout-skyfield/hooks/use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback.types";
import type { UseSkyfieldStoreResult } from "../../../use-skyfield-store/use-skyfield-store.types";
import type { SkyfieldPlaybackState } from "../../skyfield.types";
import type {
  SkyfieldCommitted,
  SkyfieldRequestState,
} from "../../use-skyfield.types";

// 🏷️ Types

/**
 * What a full sky update is asked with.
 */
export interface PrimaryRequest {
  /** The input without its time. */
  baseInput: SkyfieldInput;
  /** Whether details are asked too. */
  includeDetails: boolean;
  /** Where playback stands. */
  playback: Readonly<SkyfieldPlaybackState>;
}

/**
 * What fetched frames are buffered and published with.
 */
export type QueueStores = Pick<
  UseSkyfieldPlaybackResult,
  | "clearSkyfieldPlaybackKeyframes"
  | "getPlaybackKeyframeStepMs"
  | "storeSkyfieldPlaybackKeyframe"
> &
  Pick<UseSkyfieldStoreResult, "publishSkyfieldDetails">;

/**
 * What useSkyfieldQueue returns.
 */
export interface UseSkyfieldQueueResult {
  /**
   * A sky as the other layout draws it.
   */
  carrySkyfield: (
    committed: SkyfieldCommitted,
    localSiderealDegrees: number,
  ) => SkyfieldCommitted;
  /**
   * Fetches the queued skies in turn.
   */
  drainSkyfieldQueue: (
    state: SkyfieldRequestState,
    commitSky: (sky: SkyfieldCommitted) => void,
  ) => Promise<void>;
  /**
   * Queues playback's next keyframes.
   */
  enqueueLookaheadKeyframes: (
    state: SkyfieldRequestState,
    baseInput: SkyfieldInput,
    playback: Readonly<SkyfieldPlaybackState>,
  ) => void;
  /**
   * Queues a full sky update.
   */
  enqueuePrimarySkyfieldRequest: (
    state: SkyfieldRequestState,
    context: Readonly<PrimaryRequest>,
  ) => void;
  /**
   * The newer sky, or the unchanged one.
   */
  keepSkyfield: (
    last: null | SkyfieldCommitted,
    next: SkyfieldCommitted,
  ) => SkyfieldCommitted;
}
