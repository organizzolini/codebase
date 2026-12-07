// 🏷️ Types

/**
 * The link's folded strips, and the handler that writes them.
 */
export interface UseFoldingResult {
  fold: string | undefined;
  handleFoldChange: (fold: string | undefined) => void;
}
