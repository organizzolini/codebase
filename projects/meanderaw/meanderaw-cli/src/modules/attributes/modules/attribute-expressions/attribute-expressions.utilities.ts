import type { AttributeMetadata } from "../../attributes.types";
import type {
  AttributeOperand,
  AttributeOperator,
  CombinedAttribute,
  ExpressionTree,
} from "./attribute-expressions.types";

// 🌎 Public Functions

/** Every operand holds. */
export function allOf(
  ...operands: readonly AttributeOperand[]
): ExpressionTree {
  return operation("and", operands);
}

/** At least one operand holds. */
export function anyOf(
  ...operands: readonly AttributeOperand[]
): ExpressionTree {
  return atLeast(sum(...operands), 1);
}

/** Whether `left` is `right` or more. */
export function atLeast(
  left: AttributeOperand,
  right: AttributeOperand,
): ExpressionTree {
  return operation("atLeast", [left, right]);
}

/** Whether `left` is `right` or less. */
export function atMost(
  left: AttributeOperand,
  right: AttributeOperand,
): ExpressionTree {
  return operation("atMost", [left, right]);
}

/** A combined attribute: its catalog entry and the tree that defines it. */
export function combined(
  metadata: AttributeMetadata,
  expression: AttributeOperand,
): CombinedAttribute {
  return { expression: toExpression(expression), metadata };
}

/** `left` less `right`. */
export function difference(
  left: AttributeOperand,
  right: AttributeOperand,
): ExpressionTree {
  return operation("subtract", [left, right]);
}

/** Whether `left` and `right` are the same. */
export function equals(
  left: AttributeOperand,
  right: AttributeOperand,
): ExpressionTree {
  return operation("equal", [left, right]);
}

/** Whether the operand does not hold. */
export function negation(operand: AttributeOperand): ExpressionTree {
  return operation("not", [operand]);
}

/** A named pattern: a yes-or-no value of the `pattern` field. */
export function pattern(
  metadata: Pick<AttributeMetadata<boolean>, "description" | "key" | "name">,
  expression: AttributeOperand,
): CombinedAttribute {
  return combined(
    {
      ...metadata,
      category: "compound",
      field: "pattern",
      valueType: "boolean",
    },
    expression,
  );
}

/** The operands multiplied together. */
export function product(
  ...operands: readonly AttributeOperand[]
): ExpressionTree {
  return operation("multiply", operands);
}

/** `left` divided by `right`. */
export function quotient(
  left: AttributeOperand,
  right: AttributeOperand,
): ExpressionTree {
  return operation("divide", [left, right]);
}

/** The operands added together. */
export function sum(...operands: readonly AttributeOperand[]): ExpressionTree {
  return operation("add", operands);
}

// 🔏 Private Functions

/** An operator node over its operands. */
function operation(
  operator: AttributeOperator,
  operands: readonly AttributeOperand[],
): ExpressionTree {
  return {
    children: operands.map((operand) => toExpression(operand)),
    kind: "operator",
    operator,
  };
}

/** The node an operand stands for. */
function toExpression(operand: AttributeOperand): ExpressionTree {
  if (typeof operand === "number") return { kind: "number", value: operand };

  return typeof operand === "string"
    ? { attribute: operand, kind: "attribute" }
    : operand;
}
