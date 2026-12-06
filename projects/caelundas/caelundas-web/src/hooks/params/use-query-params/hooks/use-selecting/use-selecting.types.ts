// 🏷️ Types

/**
 * The link's selected columns and metrics, and the handlers that write them.
 */
export interface UseSelectingResult {
  columns: readonly string[] | undefined;
  handleColumnsChange: (columns: readonly string[] | undefined) => void;
  handleMetricsChange: (metrics: readonly string[] | undefined) => void;
  metrics: readonly string[] | undefined;
}
