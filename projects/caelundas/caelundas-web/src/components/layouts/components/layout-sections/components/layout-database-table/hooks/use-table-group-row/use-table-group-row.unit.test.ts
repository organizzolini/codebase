import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTableGroupRow } from "./use-table-group-row";

vi.hoisted(() => {
  vi.resetModules();
});

const replaced = vi.hoisted(() => ({
  deriveChildColor: undefined as (() => string) | undefined,
}));

vi.mock(
  import("../../../../../../hooks/use-color-derive/use-color-derive"),
  async (importOriginal) => {
    const actual = await importOriginal();

    return {
      ...actual,
      useColorDerive: () => {
        const real = actual.useColorDerive();

        return {
          ...real,
          deriveChildColor: replaced.deriveChildColor ?? real.deriveChildColor,
        };
      },
    };
  },
);

import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

const { createNodeColors, getGroupTint } = renderHook(() => useTableGroupRow())
  .result.current;

describe(useTableGroupRow, () => {
  describe(createNodeColors, () => {
    const make = (
      id: string,
      key: null | string,
      children: EventGroupNode[] = [],
    ): EventGroupNode => ({
      children,
      count: 0,
      events: [],
      id,
      key,
      label: id,
      level: 0,
    });

    it("colors an attribute from the legend and the groups beneath it near it", () => {
      const child = make("p/c", "c");
      const root = { ...make("p", "p"), children: [child] };
      const colors = createNodeColors([root], new Map([["p", "#ff0000"]]));

      expect(colors.get("p")).toBe("#ff0000");
      expect(colors.get("p/c")).toMatch(/^oklch\(/u);
    });

    it("colors a group whose facet is not read yet, and the groups it has once they are", () => {
      const colors = createNodeColors(
        [
          { children: null, id: "a", key: "a" },
          {
            children: [{ children: null, id: "b/c", key: "c" }],
            id: "b",
            key: "b",
          },
        ],
        new Map([
          ["a", "#00ff00"],
          ["b", "#0000ff"],
        ]),
      );

      expect(colors.get("a")).toBe("#00ff00");
      expect(colors.get("b/c")).toMatch(/^oklch\(/u);
    });

    it("leaves an uncolored top group, and its uncolored children, plain", () => {
      expect(createNodeColors([make("n", null) as never], new Map()).size).toBe(
        0,
      );
    });
  });

  describe(getGroupTint, () => {
    const node = {
      children: [],
      count: 0,
      events: [],
      id: "a",
      key: "a",
      label: "A",
      level: 0,
    };

    it("tints a group whose key has a color", () => {
      const tint = getGroupTint(new Map([["a", "red"]]), node);

      expect(tint?.background).toContain("red");
    });

    it("gives no tint without colors, a key, or a legend entry", () => {
      expect(getGroupTint(undefined, node)).toBeUndefined();
      expect(getGroupTint(new Map(), node)).toBeUndefined();
      expect(getGroupTint(new Map([["x", "red"]]), node)).toBeUndefined();
    });
  });

  it("returns the same functions across a rerender, and builds anew for a changed deriveChildColor", () => {
    const { rerender, result } = renderHook(() => useTableGroupRow());
    const first = result.current;
    const child = {
      children: [],
      count: 0,
      events: [],
      id: "p/c",
      key: "c",
      label: "c",
      level: 1,
    };
    const root = { ...child, children: [child], id: "p", key: "p" };

    rerender();

    expect(result.current.createNodeColors).toBe(first.createNodeColors);
    expect(result.current.createRowColors).toBe(first.createRowColors);
    expect(result.current.getGroupTint).toBe(first.getGroupTint);

    replaced.deriveChildColor = () => "derived";

    try {
      rerender();

      expect(result.current.createNodeColors).not.toBe(first.createNodeColors);
      expect(result.current.createRowColors).not.toBe(first.createRowColors);
      expect(result.current.getGroupTint).toBe(first.getGroupTint);
      expect(
        result.current
          .createNodeColors([root], new Map([["p", "#ff0000"]]))
          .get("p/c"),
      ).toBe("derived");
    } finally {
      replaced.deriveChildColor = undefined;
    }
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useTableGroupRow());

    expect(result.current).toStrictEqual({
      createNodeColors: expect.any(Function),
      createRowColors: expect.any(Function),
      getGroupTint: expect.any(Function),
    });
  });
});
