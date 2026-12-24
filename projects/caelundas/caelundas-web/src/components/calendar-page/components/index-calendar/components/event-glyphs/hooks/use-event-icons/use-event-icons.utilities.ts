import { FILES_BY_NAMED_SYMBOL } from "./use-event-icons.constants";

// 🌎 Public Functions

/**
 * The files a shared symbol takes from the event's name, else the ones given.
 */
export function toNamedFiles(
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

// 🔏 Private Functions
