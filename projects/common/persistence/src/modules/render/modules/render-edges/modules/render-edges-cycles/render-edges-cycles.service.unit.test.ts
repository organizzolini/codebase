import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { RenderEdgesCyclesService } from "./render-edges-cycles.service";

import type { GraphEdgesEdge } from "../../render-edges.types";

/** An edge between two named nodes, without a label or weight. */
const edge = (source: string, target: string): GraphEdgesEdge => ({
  source,
  target,
});

/** The four edges of a diamond. */
const DIAMOND = [
  edge("A", "B"),
  edge("A", "C"),
  edge("B", "D"),
  edge("C", "D"),
];

describe(RenderEdgesCyclesService, () => {
  let cyclesService: RenderEdgesCyclesService;

  beforeAll(async () => {
    ({ instance: cyclesService } = await buildTestingModule(
      RenderEdgesCyclesService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RenderEdgesCyclesService);

    expect(instance).toBeInstanceOf(RenderEdgesCyclesService);
  });

  describe("findEdgesCycles", () => {
    it("finds no cycle in a diamond", () => {
      expect(cyclesService.findEdgesCycles(DIAMOND)).toStrictEqual([]);
    });

    it("finds a self-loop as a one-node cycle", () => {
      expect(
        cyclesService.findEdgesCycles([edge("A", "A"), edge("A", "B")]),
      ).toStrictEqual([["A"]]);
    });

    it("names every node of a cycle, sorted", () => {
      const cycles = cyclesService.findEdgesCycles([
        edge("C", "A"),
        edge("A", "B"),
        edge("B", "C"),
        edge("C", "D"),
      ]);

      expect(cycles).toStrictEqual([["A", "B", "C"]]);
    });

    it("finds each separate cycle once, ordered by its first node", () => {
      const cycles = cyclesService.findEdgesCycles([
        edge("X", "Y"),
        edge("Y", "X"),
        edge("A", "B"),
        edge("B", "A"),
        edge("B", "X"),
      ]);

      expect(cycles).toStrictEqual([
        ["A", "B"],
        ["X", "Y"],
      ]);
    });

    it("handles a long chain without recursing", () => {
      const chain = Array.from({ length: 20_000 }, (_value, index) =>
        edge(String(index), String(index + 1)),
      );

      expect(cyclesService.findEdgesCycles(chain)).toStrictEqual([]);
    });
  });
});
