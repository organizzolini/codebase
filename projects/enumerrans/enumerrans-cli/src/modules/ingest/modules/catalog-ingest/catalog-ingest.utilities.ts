import { METRICS } from "@codebase/enumerrans-core";

import type { ExpressionNode, MetricSpec } from "./catalog-ingest.types";

// 🌎 Public Functions

/** Every metric's expression nodes, in the order they are written. */
export function allExpressionNodes(): ExpressionNode[] {
  return METRICS.flatMap((metric) => expressionNodesOf(metric));
}

/** Every node of a metric's expression, parents before their operands, with its path. */
export function expressionNodesOf(metric: MetricSpec): ExpressionNode[] {
  const nodes: ExpressionNode[] = [];
  const visit = (step: {
    readonly node: MetricSpec["expression"];
    readonly parentPath: null | string;
    readonly path: string;
    readonly position: number;
  }): void => {
    const { node, parentPath, path, position } = step;
    if (node.kind === "measure") {
      nodes.push({
        kind: "measure",
        measure: node.measure,
        operator: null,
        parentPath,
        path,
        position,
      });
      return;
    }

    nodes.push({
      kind: "operator",
      measure: null,
      operator: node.operator,
      parentPath,
      path,
      position,
    });
    node.operands.forEach((operand, index) => {
      visit({
        node: operand,
        parentPath: path,
        path: `${path}/${index}`,
        position: index,
      });
    });
  };
  visit({
    node: metric.expression,
    parentPath: null,
    path: metric.slug,
    position: 0,
  });

  return nodes;
}

// 🔏 Private Functions
