import type { RelativePeriod } from "../../../query-bar/components/date-facet/components/date-picker/date-picker.types";
import type {
  QueryFilterRule,
  QueryState,
} from "../../components/query-language/query-language.types";

// 🏷️ Types

/** A date rule's values: a current period's word, or two days. */
export type LinkDays = readonly [RelativePeriod] | readonly [string, string];

/**
 * What the date rules give.
 */
export interface UseDateRulesResult {
  /** The link's date rule as written, a word unresolved, or nothing. */
  readLinkDays: (
    filter: readonly QueryFilterRule[] | undefined,
  ) => LinkDays | undefined;
  /** The rules with these days' one last, replacing any other. */
  toDatedRules: (
    filter: readonly QueryFilterRule[] | undefined,
    dates: LinkDays | undefined,
  ) => QueryFilterRule[];
  /** The link showing these days. */
  toDatesSearch: <TSearch extends Pick<QueryState, "filtering">>(
    previous: Readonly<TSearch>,
    dates: LinkDays,
  ) => TSearch;
}
