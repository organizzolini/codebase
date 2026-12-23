import type { NumbersQuery } from "../../../../../../graphql/generated/operations";
import type { NumbersState } from "../../../../numbers-page.types";

// 🏷️ Types

/** Which numbers are read, and who is told their total. */
export interface UseNumbersProperties {
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: ((total: number) => void) | undefined;
  /** The slugs of the headings opened to reach these numbers. */
  path: readonly string[];
  value: NumbersState;
}

/** What one page of numbers holds. */
export interface UseNumbersResult {
  error: Error | undefined;
  /** Whether this page's read has yet to come. */
  isLoading: boolean;
  retry: () => void;
  /** None until read, and none once the read has failed. */
  rows: NumbersQuery["numbers"]["numbers"] | undefined;
  total: number | undefined;
}
