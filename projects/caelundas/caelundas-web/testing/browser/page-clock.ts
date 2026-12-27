import { act } from "@testing-library/react";
import { onTestFinished, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

/** The longest the clock runs before React draws. */
const SLICE_MILLISECONDS = 50;

/**
 * Puts the page's frames and timers on a clock a test can run ahead, until the
 * test ends. It keeps time by itself otherwise.
 */
export function installPageClock(): void {
  vi.useFakeTimers({
    shouldAdvanceTime: true,
    toFake: [
      "cancelAnimationFrame",
      "clearTimeout",
      "performance",
      "requestAnimationFrame",
      "setTimeout",
    ],
  });
  onTestFinished(() => {
    vi.useRealTimers();
  });
}

/**
 * Runs some milliseconds of the page's frames and timers, a slice at a time, then
 * waits for any request they sent.
 */
export async function runPageClock(milliseconds: number): Promise<void> {
  // React draws only as each `act` ends, and drawing may start another timer.
  for (let left = milliseconds; left > 0; left -= SLICE_MILLISECONDS) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(Math.min(left, SLICE_MILLISECONDS));
    });
  }
  await act(settleGraphqlMockServer);
}
