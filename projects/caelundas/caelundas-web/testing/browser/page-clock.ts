import { act } from "@testing-library/react";
import { onTestFinished, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

/** Time between frames, as on a slow machine, since each is costly to draw. */
const FRAME_MILLISECONDS = 50;

/**
 * Puts the page's frames and timers on a clock a test can run ahead, until the
 * test ends. It keeps time by itself otherwise.
 */
export function installPageClock(): void {
  const { cancelAnimationFrame, requestAnimationFrame } = globalThis;

  vi.useFakeTimers({
    shouldAdvanceTime: true,
    toFake: ["clearTimeout", "performance", "setTimeout"],
  });
  // Vitest's own frames come every 16 ms, however long each takes to draw.
  globalThis.requestAnimationFrame = (draw): number =>
    Number(
      setTimeout(() => {
        draw(performance.now());
      }, FRAME_MILLISECONDS),
    );
  globalThis.cancelAnimationFrame = (frame): void => {
    clearTimeout(frame);
  };
  onTestFinished(() => {
    vi.useRealTimers();
    Object.assign(globalThis, { cancelAnimationFrame, requestAnimationFrame });
  });
}

/**
 * Runs some milliseconds of the page's frames and timers, a slice at a time, then
 * waits for any request they sent.
 */
export async function runPageClock(milliseconds: number): Promise<void> {
  // React draws only as each `act` ends, and drawing may start another timer.
  for (let left = milliseconds; left > 0; left -= FRAME_MILLISECONDS) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(Math.min(left, FRAME_MILLISECONDS));
    });
  }
  await act(settleGraphqlMockServer);
}
