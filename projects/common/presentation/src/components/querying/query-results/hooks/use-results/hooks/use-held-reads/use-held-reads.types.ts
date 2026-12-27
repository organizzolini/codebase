import type { QueryClient } from "@tanstack/react-query";

// 🏷️ Types

/** The held reads. */
export interface UseHeldReadsResult {
  scrollBackWhenRead: (kept: string, client: QueryClient) => () => void;
}
