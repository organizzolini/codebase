// 🏷️ Types

/**
 * What namedFiles gives.
 */
export interface UseNamedFilesResult {
  /**
   * The files the event's name picks, else the ones given.
   */
  toNamedFiles: (
    symbol: string,
    name: string,
    files: readonly (string | undefined)[],
  ) => readonly (string | undefined)[];
}
