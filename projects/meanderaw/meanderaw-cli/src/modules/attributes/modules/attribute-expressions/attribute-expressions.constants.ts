import type { AttributeOperator } from "./attribute-expressions.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What each operator makes of its operands' values. */
export const ATTRIBUTE_OPERATORS: Readonly<
  Record<AttributeOperator, (values: readonly number[]) => number>
> = {
  add: (values) => values.reduce((total, value) => total + value, 0),
  and: (values) => Number(values.every((value) => value !== 0)),
  atLeast: ([left = 0, right = 0]) => Number(left >= right),
  atMost: ([left = 0, right = 0]) => Number(left <= right),
  divide: ([left = 0, right = 0]) => left / right,
  equal: ([left = 0, right = 0]) => Number(left === right),
  multiply: (values) => values.reduce((total, value) => total * value, 1),
  not: ([value = 0]) => Number(value === 0),
  subtract: ([left = 0, right = 0]) => left - right,
};

/** Thrown for a tree that reads itself, directly or through others. */
export class CyclicAttributeError extends Error {
  constructor(reference: string) {
    super(`The expression of attribute "${reference}" reads itself`);
    this.name = "CyclicAttributeError";
  }
}

/** Thrown for a tree that reads an attribute with no value or tree. */
export class UnknownAttributeReferenceError extends Error {
  constructor(reference: string) {
    super(`No value or expression for attribute "${reference}"`);
    this.name = "UnknownAttributeReferenceError";
  }
}
