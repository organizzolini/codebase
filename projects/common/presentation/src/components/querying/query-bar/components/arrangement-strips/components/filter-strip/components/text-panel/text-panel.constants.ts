import type { QueryOperator } from "../../../../../../query-bar.types";

// 🔐 Private Constants

// 🔑 Public Constants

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
