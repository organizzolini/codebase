import type { QueryReadKey } from "../../use-query-read.types";
import type { QueryClient } from "@tanstack/react-query";

// 🏷️ Types

/** The reader of page totals. */
export interface UseLevelReadsResult {
  findPageTotal: (
    client: QueryClient,
    queryKey: QueryReadKey,
  ) => number | undefined;
}
