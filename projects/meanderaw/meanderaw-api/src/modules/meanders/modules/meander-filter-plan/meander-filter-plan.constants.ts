// 🔐 Private Constants

// 🔑 Public Constants

/** What a rule compares a value with. */
export const MeanderFilterOperator = {
  BETWEEN: "between",
  EQ: "eq",
  GT: "gt",
  GTE: "gte",
  IS: "is",
  IS_NOT: "is_not",
  LT: "lt",
  LTE: "lte",
  NE: "ne",
} as const;
