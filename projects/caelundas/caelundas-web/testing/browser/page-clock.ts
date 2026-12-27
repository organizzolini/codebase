import { act } from "@testing-library/react";
import { onTestFinished, vi } from "vitest";

import { settleGraphqlMockServer } from "@codebase/interface/testing";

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
 * Runs some milliseconds of the page's frames and timers at once, then waits
 * for any request they sent.
 */
export async function runPageClock(milliseconds: number): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds);
    await settleGraphqlMockServer();
  });
}
