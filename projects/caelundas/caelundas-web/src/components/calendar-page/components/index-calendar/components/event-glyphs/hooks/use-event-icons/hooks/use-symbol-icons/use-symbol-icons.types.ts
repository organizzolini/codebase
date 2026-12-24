// 🏷️ Types

/**
 * Where a symbol is written: first among the symbols, and in which event.
 */
export interface SymbolContext {
  leading: boolean;
  name?: string;
}

/**
 * A file's name and where it is served from.
 */
export interface SymbolIcon {
  file: string;
  url: string;
}

/**
 * What symbol icons gives.
 */
export interface UseSymbolIconsResult {
  /**
   * Files drawing a symbol at an index, and its character count.
   */
  findSymbolFiles: (
    chars: readonly string[],
    index: number,
    context: Readonly<SymbolContext>,
  ) => { files: readonly (string | undefined)[]; length: number };
  /**
   * Reads the symbol at an index: its icons and character count.
   */
  readSymbol: (
    chars: readonly string[],
    index: number,
    context: Readonly<SymbolContext>,
  ) => undefined | { icons: SymbolIcon[]; length: number };
  /**
   * Icons for the files, or nothing if any file is unknown.
   */
  toIcons: (files: readonly (string | undefined)[]) => SymbolIcon[] | undefined;
}
