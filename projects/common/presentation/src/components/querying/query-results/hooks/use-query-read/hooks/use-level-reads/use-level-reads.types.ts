import type {
  QueryReadKey,
  QueryReadSettings,
} from "../../use-query-read.types";
import type { QueryClient } from "@tanstack/react-query";

// 🏷️ Types

/** The reader of page totals. */
export interface UseLevelReadsResult {
  findHeldTotal: (
    client: QueryClient,
    settings: Readonly<Pick<QueryReadSettings, "noun" | "value">>,
    request: string,
  ) => number | undefined;
  findPageTotal: (
    client: QueryClient,
    queryKey: QueryReadKey,
  ) => number | undefined;
}
