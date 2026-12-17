import type { MetricsData } from "../../../../../../../layout-groups-provider/hooks/use-event-pages/hooks/use-page-readers/events-api.types";

// 🏷️ Types

/**
 * How the last settled read ended, and the read it was for.
 */
export interface SettledMetrics {
  error: Error | undefined;
  key: string;
  status: "error" | "loading" | "ready";
}

/**
 * The metrics read, how the read stands, and a way to reread.
 */
export interface UseMetricsResult {
  /**
   * The last answer, kept while the next is read; absent before the first.
   */
  data: MetricsData | undefined;
  /**
   * Why the last read failed, while `status` is `error`.
   */
  error: Error | undefined;
  /**
   * Forgets the cached answer and asks the API again.
   */
  refetch: () => void;
  status: "error" | "loading" | "ready";
}
