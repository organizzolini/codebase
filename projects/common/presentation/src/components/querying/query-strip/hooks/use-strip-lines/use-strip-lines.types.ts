// 🏷️ Types

/** The watcher of a strip's lines. */
export interface UseStripLinesResult {
  observeStripLines: (root: HTMLDivElement) => () => void;
}
