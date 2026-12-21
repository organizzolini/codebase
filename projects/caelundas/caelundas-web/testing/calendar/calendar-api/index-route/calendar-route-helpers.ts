import { waitFor } from "@testing-library/react";
import { expect } from "vitest";

import { BUILDER_WAIT } from "../../calendar-page";
import { readServedApi } from "../calendar-api";

/**
 * A promise that waits until the test opens it.
 */
export function createGate(): { open: () => void; wait: Promise<void> } {
  const held: { resolve?: () => void } = {};
  const wait = new Promise<void>((resolve) => {
    held.resolve = resolve;
  });

  return { open: () => held.resolve?.(), wait };
}

export const ALL_EVENTS = `&filter=${encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
)}`;

/**
 * Waits for the load to land and the reads pending to answer, then pauses to catch a late read.
 */
export async function settle(): Promise<void> {
  await waitFor(() => {
    expect(document.querySelector("section")?.getAttribute("aria-busy")).toBe(
      "false",
    );
  }, BUILDER_WAIT);
  await waitFor(() => {
    const { pending } = readServedApi();

    expect(pending.eventPages + pending.groupPages).toBe(0);
  }, BUILDER_WAIT);

  // The mocked API cannot say that no read is still to come, so this pause is there to catch a late one.
  await new Promise((resolve) => {
    setTimeout(resolve, 500);
  });
}
