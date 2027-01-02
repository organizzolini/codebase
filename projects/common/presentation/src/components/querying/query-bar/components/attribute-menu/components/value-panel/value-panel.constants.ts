import type { QueryOperator } from "../../../../../query-link/components/query-language/query-language.types";
import type { AttributeComparison } from "../../attribute-menu.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The comparisons whose one value is the most that matches. */
export const UPPER_BOUNDS: ReadonlySet<QueryOperator> = new Set([
  "AT_MOST",
  "LESS_THAN",
]);

/** The number comparisons a link holds and the API takes. */
export const NUMBER_COMPARISONS: readonly {
  isRanged?: boolean;
  name: string;
  operator: QueryOperator;
}[] = [
  { name: "is", operator: "IS" },
  { isRanged: true, name: "is between", operator: "BETWEEN" },
  { name: "is more than", operator: "GREATER_THAN" },
  { name: "is at least", operator: "AT_LEAST" },
  { name: "is less than", operator: "LESS_THAN" },
  { name: "is at most", operator: "AT_MOST" },
];

/** The negatives a number offers; a link may negate any other. */
export const NUMBER_NEGATIVES: Partial<Record<QueryOperator, string>> = {
  BETWEEN: "is not between",
  IS: "is not",
};

/** The comparisons of an attribute that names none. */
export const DEFAULT_OPERATORS: Readonly<
  Record<"number" | "text", readonly QueryOperator[]>
> = { number: ["BETWEEN"], text: ["IS"] };

/** Starts a negated comparison's value. */
export const NEGATED_PREFIX = "not:";

/** What any value and no value read as, by their value. */
export const ANY_WORDS = { ANY: "any value", "not:ANY": "no value" } as const;

/** Offered beside every kind of input, taking no value. */
export const ANY_COMPARISONS: readonly AttributeComparison[] = [
  {
    condition: { operator: "ANY" },
    isRanged: false,
    label: ANY_WORDS.ANY,
    value: "ANY",
  },
  {
    condition: { negated: true, operator: "ANY" },
    isRanged: false,
    label: ANY_WORDS["not:ANY"],
    value: "not:ANY",
  },
];

/** The text operators in the order offered, with what each reads. */
export const TEXT_OPERATORS: readonly {
  name: string;
  negatedName?: string;
  operator: QueryOperator;
}[] = [
  { name: "matches", operator: "MATCHES" },
  { name: "is", operator: "IS" },
  {
    name: "starts with",
    negatedName: "does not start with",
    operator: "STARTS_WITH",
  },
  {
    name: "contains",
    negatedName: "does not contain",
    operator: "CONTAINS",
  },
  { name: "is similar to", operator: "SIMILAR_TO" },
  { name: "means", operator: "MEANS" },
];
