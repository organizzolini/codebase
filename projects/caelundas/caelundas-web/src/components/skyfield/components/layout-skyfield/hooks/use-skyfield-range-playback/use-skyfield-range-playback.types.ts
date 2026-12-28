// 🏷️ Types

/**
 * What playback runs over.
 */
export interface SkyfieldRangePlaybackParameters {
  /**
   * The range's first day.
   */
  first: string;
  /**
   * The range's last day.
   */
  last: string;
  /**
   * Whether playback is running.
   */
  playing: boolean;
}

/** The hook only runs effects, so returns nothing. */
export type UseSkyfieldRangePlaybackResult = Record<string, never>;
