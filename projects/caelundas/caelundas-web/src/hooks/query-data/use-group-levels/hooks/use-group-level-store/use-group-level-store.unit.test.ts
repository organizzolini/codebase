import { renderHook } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { describe, expect, it } from "vitest";

import { startKept } from "../../use-group-levels.utilities";

import { useGroupLevelStore } from "./use-group-level-store";

import type { GroupTree } from "../../../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.types";

function createTree(): GroupTree {
  return {
    query: {
      days: ["2026-03-01", "2026-03-31"],
      grouping: { levels: [{ field: "year" }] },
    },
    store: startKept(null, 0).store,
  };
}

describe(useGroupLevelStore, () => {
  it("returns its result", () => {
    const tree = createTree();
    const { result } = renderHook(() =>
      useGroupLevelStore(tree, new Set(["/0:a", "/0:b"]), undefined),
    );

    expect(result.current).toMatchObject({
      key: "0",
      openKey: "/0:a\n/0:b",
      store: tree.store,
    });
    expect(result.current.latest.current.open).toStrictEqual(["/0:a", "/0:b"]);
    expect(result.current.latest.current.tree).toBe(tree);
  });

  it("starts over when the tree is another, in the render that gets it", () => {
    const first = createTree();
    const second = createTree();
    const { rerender, result } = renderHook(
      ({ tree }) => useGroupLevelStore(tree, new Set(), undefined),
      { initialProps: { tree: first } },
    );

    rerender({ tree: second });

    expect(result.current.key).toBe("1");
    expect(result.current.store).toBe(second.store);
    expect(result.current.store.levels.size).toBe(0);
  });

  it("keeps what it holds while the tree is the same", () => {
    const tree = createTree();
    const { rerender, result } = renderHook(() =>
      useGroupLevelStore(tree, new Set(), undefined),
    );
    const { store } = result.current;

    rerender();

    expect(result.current.key).toBe("0");
    expect(result.current.store).toBe(store);
  });

  it("follows the latest render before it is painted, so a press on new rows reads what they show", () => {
    const first = createTree();
    const second = createTree();
    const seen: (GroupTree | null)[] = [];
    const { rerender } = renderHook(
      ({ tree }) => {
        const { latest } = useGroupLevelStore(tree, new Set(), undefined);

        useLayoutEffect(() => {
          seen.push(latest.current.tree);
        });
      },
      { initialProps: { tree: first } },
    );

    rerender({ tree: second });

    expect(seen).toStrictEqual([first, second]);
  });
});
