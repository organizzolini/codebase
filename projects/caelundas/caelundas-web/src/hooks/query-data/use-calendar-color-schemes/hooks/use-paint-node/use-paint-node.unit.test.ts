import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePaintNode } from "./use-paint-node";

import type { PaintContext } from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";

describe(usePaintNode, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePaintNode());

    expect(result.current).toStrictEqual({ paintNode: expect.any(Function) });
  });

  it("returns the same function across a rerender", () => {
    const { rerender, result } = renderHook(() => usePaintNode());
    const first = result.current;

    rerender();

    expect(result.current.paintNode).toBe(first.paintNode);
  });

  describe("paintNode", () => {
    const child = { children: [], depth: 1, id: "b", label: "B" };
    const node = { children: [child], depth: 0, id: "a", label: "A" };

    function createContext(tops: string[]): PaintContext {
      return {
        colors: new Map(),
        legend: [],
        offset: 0,
        tops: new Set(tops),
        used: 0,
      };
    }

    it("gives a top a palette color and the tags beneath it colors near its own", () => {
      const { paintNode } = renderHook(() => usePaintNode()).result.current;
      const context = createContext(["a"]);

      paintNode(context, {
        depth: 0,
        index: 0,
        node,
        parent: undefined,
        siblings: 1,
      });

      expect([...context.colors.keys()]).toStrictEqual(["a", "b"]);
      expect(context.used).toBe(1);
      expect(context.legend.map((entry) => entry.key)).toStrictEqual([
        "a",
        "b",
      ]);
      expect(context.colors.get("b")?.color).toMatch(/^oklch\(/);
    });

    it("leaves a tag with no top and no parent uncolored, with its children", () => {
      const { paintNode } = renderHook(() => usePaintNode()).result.current;
      const context = createContext([]);

      paintNode(context, {
        depth: 0,
        index: 0,
        node,
        parent: undefined,
        siblings: 1,
      });

      expect(context.colors.size).toBe(0);
      expect(context.legend).toStrictEqual([]);
    });
  });
});
