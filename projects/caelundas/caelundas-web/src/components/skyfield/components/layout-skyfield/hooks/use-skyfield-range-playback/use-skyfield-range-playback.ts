import { useEffect } from "react";

import { useSkyfieldPlayback } from "../use-skyfield-explorer/hooks/use-skyfield-playback/use-skyfield-playback";

import type {
  SkyfieldRangePlaybackParameters,
  UseSkyfieldRangePlaybackResult,
} from "./use-skyfield-range-playback.types";

// 🧩 Hook

/**
 * Sets the playback range and ticks its clock while playing.
 */
export function useSkyfieldRangePlayback(
  parameters: Readonly<SkyfieldRangePlaybackParameters>,
): UseSkyfieldRangePlaybackResult {
  const { first, last, playing } = parameters;

  // 🪝 Hooks
  const {
    advanceSkyfieldPlayback,
    playbackTools,
    releaseSkyfieldPlaybackFrames,
    setSkyfieldPlaybackRange,
  } = useSkyfieldPlayback();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    setSkyfieldPlaybackRange(
      Date.parse(`${first}T00:00:00.000Z`),
      Date.parse(`${last}T23:59:59.000Z`),
    );
  }, [first, last, setSkyfieldPlaybackRange]);

  useEffect(() => {
    let frameId = 0;

    if (playing) {
      let previous = performance.now();
      const tick = (now: number): void => {
        const deltaSeconds = Math.min(
          0.1,
          Math.max(0.001, (now - previous) / 1000),
        );

        previous = now;
        advanceSkyfieldPlayback(playbackTools, deltaSeconds);
        frameId = requestAnimationFrame(tick);
      };

      frameId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frameId);
      // Left while playing, no frame is coming.
      releaseSkyfieldPlaybackFrames();
    };
  }, [
    advanceSkyfieldPlayback,
    playing,
    playbackTools,
    releaseSkyfieldPlaybackFrames,
  ]);

  // 🎁 Result
  return {};
}
