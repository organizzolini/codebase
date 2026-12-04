// 🏷️ Types

/**
 * Reads the icons a symbol is drawn with.
 */
export interface UseGlyphSymbolsResult {
  /**
   * The icon of an event named in `FILE_BY_EVENT_NAME` whose symbols are one
   * symbol, or `undefined` for any other.
   */
  readNamedIcon: (
    chars: readonly string[],
    name: string,
  ) => undefined | { file: string; url: string };
  /**
   * Reads the symbol at an index: its icons and character count, or `undefined` when it has no icon among the files.
   */
  readSymbol: (
    chars: readonly string[],
    index: number,
    leading: boolean,
  ) => undefined | { icons: { file: string; url: string }[]; length: number };
  /**
   * Splits text into its characters, each whole, as a loop since spreading a
   * string would split some apart.
   */
  toCharacters: (text: string) => string[];
  // TODO: Declare what the hook returns.
}
