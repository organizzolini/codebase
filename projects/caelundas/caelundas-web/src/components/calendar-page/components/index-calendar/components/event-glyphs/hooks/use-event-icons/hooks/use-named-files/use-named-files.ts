import { FILES_BY_NAMED_SYMBOL } from "../../use-event-icons.constants";

import type { UseNamedFilesResult } from "./use-named-files.types";

// 🧩 Hook

/**
 * Picks the files of a symbol shared by several events, by the event's name.
 */
export function useNamedFiles(): UseNamedFilesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toNamedFiles };
}

// 🔏 Private Functions

/**
 * The files a shared symbol takes from the event's name, else the ones given.
 */
function toNamedFiles(
  symbol: string,
  name: string,
  files: readonly (string | undefined)[],
): readonly (string | undefined)[] {
  const words = name.toLowerCase();

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [part, named] of FILES_BY_NAMED_SYMBOL[symbol] ?? []) {
    if (words.includes(part)) {
      return named;
    }
  }

  return files;
}
