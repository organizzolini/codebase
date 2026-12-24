import {
  FILE_BY_SYMBOL,
  FILES_BY_COMPOSITE_SYMBOL,
  FILES_BY_NAMED_SYMBOL,
} from "./use-event-icons.constants";

// 🌎 Public Functions

/**
 * The files a shared symbol takes from the event's name or aspect's slug, if any.
 */
export function findNamedFiles(
  symbol: string,
  name: string,
): readonly string[] | undefined {
  const words = name.toLowerCase().replaceAll(/[_-]/gu, " ");

  return FILES_BY_NAMED_SYMBOL[symbol]?.find(([part]) =>
    words.includes(part),
  )?.[1];
}

/**
 * The files drawing a symbol in the event or aspect named.
 */
export function toSymbolFiles(
  symbol: string,
  name: string,
): readonly (string | undefined)[] {
  return (
    findNamedFiles(symbol, name) ??
    FILES_BY_COMPOSITE_SYMBOL[symbol] ?? [FILE_BY_SYMBOL[symbol]]
  );
}

// 🔏 Private Functions
