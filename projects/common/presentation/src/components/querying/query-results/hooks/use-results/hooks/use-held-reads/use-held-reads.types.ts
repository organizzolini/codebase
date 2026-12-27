import type { QueryReadSettings } from "../../../use-query-read/use-query-read.types";
import type { QueryClient } from "@tanstack/react-query";

// 🏷️ Types

/** DOCT:use-held-reads */
export interface UseHeldReadsResult {
  findHeldTotal: (
    client: QueryClient,
    settings: Readonly<Pick<QueryReadSettings, "noun" | "value">>,
    request: string,
  ) => number | undefined;
  scrollBackWhenRead: (kept: string, client: QueryClient) => () => void;
}
