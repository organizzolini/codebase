import { z } from "zod";

import type { QueryOperator } from "./query-language.types";

// 🔐 Private Constants

/** Every operator a link holds. */
const OPERATORS = {
  ALL_OF: "ALL_OF",
  ANY: "ANY",
  AT_LEAST: "AT_LEAST",
  AT_MOST: "AT_MOST",
  BETWEEN: "BETWEEN",
  CONTAINS: "CONTAINS",
  GREATER_THAN: "GREATER_THAN",
  IS: "IS",
  LESS_THAN: "LESS_THAN",
  MATCHES: "MATCHES",
  MEANS: "MEANS",
  SIMILAR_TO: "SIMILAR_TO",
  STARTS_WITH: "STARTS_WITH",
} as const satisfies { [Operator in QueryOperator]: Operator };

// 🔑 Public Constants

/** The operators whose matches have a score only beside an alternative. */
export const ALTERNATIVE_SCORED_OPERATORS: ReadonlySet<QueryOperator> = new Set(
  ["CONTAINS", "STARTS_WITH"],
);

/** The field of the one rule that holds the days shown. */
export const DATE_FIELD = "date";

/** The rows a page holds when the query names none. */
export const DEFAULT_PAGE_SIZE = 50;

/** The slug of the sort by how well results match. */
export const RELEVANCE_SORT = "relevance";

/** The operators whose matches have a score. */
export const SCORED_OPERATORS: ReadonlySet<QueryOperator> = new Set([
  "MATCHES",
  "MEANS",
  "SIMILAR_TO",
]);

/** The operators whose rules are finished with no value. */
export const VALUE_OPTIONAL_OPERATORS: ReadonlySet<QueryOperator> = new Set([
  "ANY",
]);

/** A rule as a link states it, its values any texts. */
export const statedRuleSchema = z.object({
  either: z.string().min(1).exactOptional(),
  field: z.string(),
  negated: z.boolean().exactOptional(),
  operator: z.enum(OPERATORS),
  values: z.array(z.string()),
});

/** A link's filter as JSON, which one rule that is none spoils. */
export const statedFilteringSchema = z.object({
  rules: z.array(statedRuleSchema),
});
