// 🏷️ Types

/** A level's end. */
export interface UseLevelEndResult {
  toLevelEnd: (level: {
    error: Error | undefined;
    isLoading?: boolean;
    page: number;
    path: readonly string[];
    size: number;
    total: number | undefined;
  }) => { hasStatus: boolean; isPaged: boolean; skipped: number };
}
