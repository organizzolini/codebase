import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryNavigationOptions } from "../../../../query-bar.types";

// 🏷️ Types

/** The query, and where a change of it goes. */
export interface UsePhoneLayoutOptions {
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}
