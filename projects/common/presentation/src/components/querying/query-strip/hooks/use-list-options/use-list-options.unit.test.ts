import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useListOptions } from "./use-list-options";
const { toListOptions } = renderHook(() => useListOptions()).result.current;

describe("observeStripLines", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe(toListOptions, () => {
    /** What each handler of one item hands on, by name. */
    function run(items: readonly string[], index: number): unknown {
      const results: Record<string, unknown> = {};
      let key = "";
      const options = toListOptions(items, index, (next) => {
        results[key] = next;
      });

      for (const [name, handler] of Object.entries(options)) {
        key = name;
        handler?.();
      }

      return results;
    }

    it("moves, keeps only and removes an item in the middle", () => {
      expect(run(["a", "b", "c"], 1)).toStrictEqual({
        onMoveLeft: ["b", "a", "c"],
        onMoveRight: ["a", "c", "b"],
        onOnly: ["b"],
        onRemove: ["a", "c"],
      });
    });

    it.each<[string, number, string | undefined, string | undefined]>([
      ["a b/x c/x", 1, "b/x c/x a", "a c/x b/x"],
      ["a b/x c/x", 0, undefined, "b/x c/x a"],
      ["b/x c/x a", 1, "c/x b/x a", "a b/x c/x"],
      ["b/x c/x d/y e/y", 1, "c/x b/x d/y e/y", "d/y e/y b/x c/x"],
    ])(
      "moves in %s the item at %i without parting a group",
      (list, index, left, right) => {
        const items = list.split(" ").map((name) => ({
          either: name.split("/")[1],
          name,
        }));
        const moved: string[] = [];
        const options = toListOptions(items, index, (next) => {
          moved.push(next.map(({ name }) => name).join(" "));
        });

        options.onMoveLeft?.();
        options.onMoveRight?.();

        expect(moved).toStrictEqual(
          [left, right].filter((next) => next !== undefined),
        );
      },
    );

    it("cannot move past either end", () => {
      expect(toListOptions(["a", "b"], 0, () => {}).onMoveLeft).toBeUndefined();
      expect(
        toListOptions(["a", "b"], 1, () => {}).onMoveRight,
      ).toBeUndefined();
    });

    it("can only remove the one item of a list", () => {
      expect(run(["a"], 0)).toStrictEqual({ onRemove: [] });
    });
  });
});
