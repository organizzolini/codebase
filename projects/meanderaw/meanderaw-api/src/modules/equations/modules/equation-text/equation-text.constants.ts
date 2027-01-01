import type { EquationSymbol } from "./equation-text.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How tightly an attribute, a number or a `not` holds together. */
export const TIGHTEST_BINDING = 5;

/** What is written between an operator's operands. */
export const EQUATION_SYMBOLS: Readonly<Record<string, EquationSymbol>> = {
  add: { binding: 3, symbol: " + " },
  and: { binding: 1, symbol: " and " },
  atLeast: { binding: 2, symbol: " ≥ " },
  atMost: { binding: 2, symbol: " ≤ " },
  divide: { binding: 4, symbol: " ÷ " },
  equal: { binding: 2, symbol: " = " },
  multiply: { binding: 4, symbol: " × " },
  subtract: { binding: 3, symbol: " − " },
};

/** Between alternatives; level with "and", so a mix takes parentheses. */
export const OR_SYMBOL: EquationSymbol = { binding: 1, symbol: " or " };

/** The operators that answer yes or no. */
export const FLAG_OPERATORS: ReadonlySet<null | string> = new Set([
  "and",
  "atLeast",
  "atMost",
  "equal",
  "not",
]);
