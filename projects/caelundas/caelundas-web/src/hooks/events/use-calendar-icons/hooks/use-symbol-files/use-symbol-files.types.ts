// 🏷️ Types

/**
 * A file's name and where it is served from.
 */
export interface SymbolIcon {
  file: string;
  url: string;
}

/**
 * What symbol files gives.
 */
export interface UseSymbolFilesResult {
  /**
   * The files a symbol at an index is drawn with, and its character count.
   */
  findSymbolFiles: (
    chars: readonly string[],
    index: number,
    leading: boolean,
  ) => { files: readonly (string | undefined)[]; length: number };
  /**
   * Reads the symbol at an index: its icons and character count.
   */
  readSymbol: (
    chars: readonly string[],
    index: number,
    leading: boolean,
  ) => undefined | { icons: SymbolIcon[]; length: number };
  /**
   * The icons a symbol's files are drawn as, if all are among the files.
   */
  toIcons: (files: readonly (string | undefined)[]) => SymbolIcon[] | undefined;
}
