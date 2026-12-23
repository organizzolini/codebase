/**
 * What an expression makes of measured values, the oracle the compiled SQL is
 * checked against.
 */

import type {
  EmptyValue,
  ExpressionNode,
  ExpressionOperator,
  MetricCatalog,
} from "../../src/modules/metrics/modules/measures/measures.types";

/** What an operator makes of its operands; a none operand or a zero divisor makes none. */
const OPERATORS: Readonly<
  Record<
    ExpressionOperator,
    (left: EmptyValue, right: EmptyValue) => EmptyValue
  >
> = {
  add: (left, right) => (left === null || right === null ? null : left + right),
  coalesce: (left, right) => left ?? right,
  divide: (left, right) =>
    left === null || right === null || right === 0 ? null : left / right,
  greatest: (left, right) =>
    left === null || right === null ? (left ?? right) : Math.max(left, right),
  least: (left, right) =>
    left === null || right === null ? (left ?? right) : Math.min(left, right),
  multiply: (left, right) =>
    left === null || right === null ? null : left * right,
  percent: (left, right) =>
    left === null || right === null || right === 0
      ? null
      : (100 * left) / right,
  subtract: (left, right) =>
    left === null || right === null ? null : left - right,
};

/** The value of an expression, each measure read from `readings`. */
export function evaluateExpression(
  node: ExpressionNode,
  catalog: MetricCatalog,
  readings: ReadonlyMap<string, EmptyValue>,
): EmptyValue {
  if (node.kind === "measure") {
    return readings.get(node.slug) ?? null;
  }

  if (node.kind === "metric") {
    const metric = catalog.metrics.get(node.slug);

    return metric === undefined
      ? null
      : evaluateExpression(metric.expression, catalog, readings);
  }

  const [left = null, right = null] = node.operands.map((operand) =>
    evaluateExpression(operand, catalog, readings),
  );

  return OPERATORS[node.operator](left, right);
}
