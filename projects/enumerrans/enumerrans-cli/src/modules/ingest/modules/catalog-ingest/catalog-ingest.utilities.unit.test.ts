import { describe, expect, it } from "vitest";

import { METRICS } from "@codebase/enumerrans-core";

import {
  allExpressionNodes,
  expressionNodesOf,
} from "./catalog-ingest.utilities";

describe("catalog ingest utilities", () => {
  describe("expression nodes", () => {
    it("names the root by the metric's slug and each operand by its position", () => {
      const metric = METRICS[0];
      if (metric === undefined) throw new Error("no metric");
      const nodes = expressionNodesOf(metric);

      expect(nodes[0]).toMatchObject({
        parentPath: null,
        path: metric.slug,
        position: 0,
      });

      for (const node of nodes.slice(1)) {
        expect(node.path.startsWith(`${metric.slug}/`)).toBe(true);
      }
    });

    it("lists every node of every metric, parents before their operands", () => {
      const nodes = allExpressionNodes();
      const paths = nodes.map(({ path }) => path);
      const parentsFirst = nodes.every(
        ({ parentPath, path }) =>
          parentPath === null ||
          paths.indexOf(parentPath) < paths.indexOf(path),
      );

      expect(new Set(paths).size).toBe(paths.length);
      expect(parentsFirst).toBe(true);
    });
  });
});
