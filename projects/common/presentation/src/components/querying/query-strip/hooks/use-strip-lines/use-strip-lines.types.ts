// 🏷️ Types

/** DOCT:use-strip-lines */
export interface UseStripLinesResult {
  observeStripLines: (root: HTMLDivElement) => () => void;
}
