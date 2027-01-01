import type { EquationSymbol } from "./equations.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The `equation` query's description in the schema. */
export const EQUATION_QUERY_DESCRIPTION =
  "The conditions that define a combined attribute, which all hold together; null for one measured on the drawing, or that does not exist.";

/** Every node of every equation, and the attribute it reads or defines. */
export const EQUATIONS_SQL = `select node.id, node.parent_id, node.operator, node."value",
  named.slug as attribute_slug, named."name" as attribute_name,
  named.value_type is null as attribute_is_flag, defined.slug as defines
from attribute_expressions as node
left join attributes as named on named.id = node.attribute_id
left join attributes as defined on defined.expression_id = node.id`;

/** Operands in their order under each node. */
export const EQUATIONS_SORT = [
  "node.parent_id",
  "node.position",
  "node.id",
] as const;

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

/** Between conditions at least one of which holds; level with "and", so a mix of the two takes parentheses. */
export const OR_SYMBOL: EquationSymbol = { binding: 1, symbol: " or " };

/** The operators that answer yes or no. */
export const FLAG_OPERATORS: ReadonlySet<null | string> = new Set([
  "and",
  "atLeast",
  "atMost",
  "equal",
  "not",
]);
