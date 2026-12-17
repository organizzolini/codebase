import { MAXIMUM_EVENT_READS } from "../../../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.constants";

import type { FailedRead } from "../use-group-level-failure/use-group-level-failure.types";
import type { Gate, OpenGroupLoaderInput } from "./use-open-group-loader.types";

// 🌎 Public Functions

/**
 * Runs the read when fewer than the most are running, else when one of them ends.
 */
export async function queueRead(
  gate: Gate,
  read: () => Promise<unknown>,
): Promise<unknown> {
  if (gate.active < MAXIMUM_EVENT_READS) {
    gate.active += 1;
  } else {
    // A slot that frees passes to the next waiting read as it is, so the count stays.
    await new Promise<void>((resolve) => {
      gate.waiting.push(resolve);
    });
  }

  try {
    return await read();
  } finally {
    const next = gate.waiting.shift();

    if (next === undefined) {
      gate.active -= 1;
    } else {
      next();
    }
  }
}

/**
 * Ends the failure an answer covers, or notes a failed read under every parent it asked and lets them be asked again.
 */
export function settle(
  read: Promise<unknown>,
  outcome: Readonly<{
    clear: OpenGroupLoaderInput["clear"];
    fail: OpenGroupLoaderInput["fail"];
    key: string;
    parents: readonly string[];
    read: FailedRead;
    release: () => void;
  }>,
): void {
  const { clear, fail, key, parents } = outcome;

  read.then(
    () => {
      clear(key, parents);
    },
    (error: unknown) => {
      // A claim kept would stop closing and opening the group from reading it again.
      outcome.release();
      fail(error, parents, outcome.read);
    },
  );
}

// 🔏 Private Functions
