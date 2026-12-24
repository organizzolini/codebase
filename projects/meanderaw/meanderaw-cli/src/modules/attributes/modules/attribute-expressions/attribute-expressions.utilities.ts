import type { AttributeMetadata } from "../../attributes.types";
import type {
  AttributeExpression,
  AttributeOperand,
  AttributeOperator,
  CombinedAttribute,
} from "./attribute-expressions.types";

// 🌎 Public Functions

/** Every operand holds. */
export function allOf(
  ...operands: readonly AttributeOperand[]
): AttributeExpression {
  return operation("and", operands);
}

/** Whether `left` is `right` or more. */
export function atLeast(
  left: AttributeOperand,
  right: AttributeOperand,
): AttributeExpression {
  return operation("atLeast", [left, right]);
}

/** Whether `left` is `right` or less. */
export function atMost(
  left: AttributeOperand,
  right: AttributeOperand,
): AttributeExpression {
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
): AttributeExpression {
  return operation("subtract", [left, right]);
}

/** Whether `left` and `right` are the same. */
export function equals(
  left: AttributeOperand,
  right: AttributeOperand,
): AttributeExpression {
  return operation("equal", [left, right]);
}

/** Whether the operand does not hold. */
export function negation(operand: AttributeOperand): AttributeExpression {
  return operation("not", [operand]);
}

/** The operands multiplied together. */
export function product(
  ...operands: readonly AttributeOperand[]
): AttributeExpression {
  return operation("multiply", operands);
}

/** `left` divided by `right`. */
export function quotient(
  left: AttributeOperand,
  right: AttributeOperand,
): AttributeExpression {
  return operation("divide", [left, right]);
}

/** The operands added together. */
export function sum(
  ...operands: readonly AttributeOperand[]
): AttributeExpression {
  return operation("add", operands);
}

// 🔏 Private Functions

/** An operator node over its operands. */
function operation(
  operator: AttributeOperator,
  operands: readonly AttributeOperand[],
): AttributeExpression {
  return {
    children: operands.map((operand) => toExpression(operand)),
    kind: "operator",
    operator,
  };
}

/** The node an operand stands for. */
function toExpression(operand: AttributeOperand): AttributeExpression {
  if (typeof operand === "number") return { kind: "number", value: operand };

  return typeof operand === "string"
    ? { attribute: operand, kind: "attribute" }
    : operand;
}
