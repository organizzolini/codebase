import { describe, expect, expectTypeOf, it, vi } from "vitest";

import { EMPTY_QUERY, FULL_QUERY } from "./query-bar.fixtures";
import {
  nameOf,
  setSlice,
  toFold,
  toListOptions,
  toNodes,
  toPickFacets,
  toQueryInput,
  toReplaceMenu,
  toSingle,
} from "./query-bar.utilities";

import type { QueryInputShape } from "./query-bar.types";

/** The interface's `QueryInput`, copied by shape: its optional slices, a required pagination. */
interface InterfaceFilterNodeInput {
  and?: InterfaceFilterNodeInput[] | null;
  filter?: null | string;
  not?: InterfaceFilterNodeInput | null;
  or?: InterfaceFilterNodeInput[] | null;
  range?: null | { end?: null | number; field: string; start?: null | number };
}

interface InterfaceQueryInput {
  filtering?: null | { root: InterfaceFilterNodeInput };
  grouping?: null | { levels: string[] };
  pagination: { page: number; size: number };
  path?: null | string[];
  selecting?: null | { fields: string[]; tags: string[] };
  sorting?: null | {
    levels: { direction: "ASCENDING" | "DESCENDING"; slug: string }[];
  };
  viewing?: null | { view: string };
}

describe("query-bar utilities", () => {
  describe(nameOf, () => {
    it("names the option, else falls back to the slug", () => {
      const options = [{ name: "Table", slug: "table" }];

      expect(nameOf(options, "table")).toBe("Table");
      expect(nameOf(options, "cards")).toBe("cards");
    });
  });

  describe(setSlice, () => {
    it("sets a slice and removes it, leaving the rest", () => {
      expect(
        setSlice(EMPTY_QUERY, "viewing", { view: "overview" }),
      ).toStrictEqual({ ...EMPTY_QUERY, viewing: { view: "overview" } });
      expect(setSlice(FULL_QUERY, "viewing", undefined)).not.toHaveProperty(
        "viewing",
      );
    });

    it("returns to the first page when the results change, keeping the size", () => {
      for (const key of [
        "filtering",
        "grouping",
        "sorting",
        "viewing",
      ] as const) {
        expect(setSlice(FULL_QUERY, key, undefined).pagination).toStrictEqual({
          page: 1,
          size: 25,
        });
      }
    });

    it("keeps the page when only the page or the fields shown change", () => {
      expect(
        setSlice(FULL_QUERY, "pagination", { page: 2, size: 25 }).pagination,
      ).toStrictEqual({ page: 2, size: 25 });
      expect(
        setSlice(FULL_QUERY, "selecting", undefined).pagination,
      ).toStrictEqual({ page: 3, size: 25 });
    });
  });

  describe(toNodes, () => {
    it("makes a leaf per option, valued with the prefix", () => {
      expect(
        toNodes(
          [{ name: "Prime", note: "Only itself", slug: "prime" }],
          "tag:",
        ),
      ).toStrictEqual([
        {
          label: "Prime",
          links: undefined,
          note: "Only itself",
          value: "tag:prime",
        },
      ]);
    });
  });

  describe(toPickFacets, () => {
    it("makes a button per pick that removes it", () => {
      const onChange = vi.fn<(values: string[]) => void>();
      const [facet] = toPickFacets(
        [
          { name: "Digits", value: "digits" },
          { name: "Parity", value: "parity" },
        ],
        onChange,
      );

      facet?.onPress?.();

      expect(facet?.title).toBe("Remove Digits");
      expect(onChange).toHaveBeenCalledExactlyOnceWith(["parity"]);
    });
  });

  describe(toSingle, () => {
    it("hands over the one value, and nothing when there is none", () => {
      const onPick = vi.fn<(value: string) => void>();

      toSingle(onPick)(["a", "b"]);
      toSingle(onPick)([]);

      expect(onPick).toHaveBeenCalledExactlyOnceWith("a");
    });
  });

  describe(toQueryInput, () => {
    it("drops the layout and display and keeps every other slice", () => {
      expect(toQueryInput(FULL_QUERY)).toStrictEqual({
        filtering: FULL_QUERY.filtering,
        grouping: { levels: ["parity"] },
        pagination: { page: 3, size: 25 },
        selecting: { fields: ["digits"], tags: ["prime"] },
        sorting: { levels: [{ direction: "ASCENDING", slug: "digits" }] },
        viewing: { view: "overview" },
      });
    });

    it("names the first page of fifty when the query names none, and leaves absent slices out", () => {
      expect(toQueryInput(EMPTY_QUERY)).toStrictEqual({
        pagination: { page: 1, size: 50 },
      });
    });

    it("is assignable to the interface's input, and holds no key it lacks", () => {
      expectTypeOf<QueryInputShape>().toExtend<InterfaceQueryInput>();
      expectTypeOf<keyof QueryInputShape>().toExtend<
        keyof InterfaceQueryInput
      >();
      expectTypeOf(toQueryInput(FULL_QUERY)).toExtend<InterfaceQueryInput>();
    });
  });

  describe(toFold, () => {
    it("folds and unfolds one strip, leaving the others and the page", () => {
      const onChange = vi.fn<(next: typeof FULL_QUERY) => void>();
      const value = { ...FULL_QUERY, folded: ["group" as const] };
      const fold = toFold({ onChange, value }, "sort");

      expect(fold.isFolded).toBe(false);
      expect(toFold({ onChange, value }, "group").isFolded).toBe(true);

      fold.onFold();

      expect(onChange).toHaveBeenLastCalledWith({
        ...value,
        folded: ["group", "sort"],
      });

      toFold({ onChange, value }, "group").onUnfold();

      expect(onChange).toHaveBeenLastCalledWith({ ...value, folded: [] });
    });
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

  describe(toReplaceMenu, () => {
    const items = [
      {
        children: [
          { label: "Digits", value: "digits" },
          { label: "Parity", value: "parity" },
        ],
        label: "Fields",
        value: "fields",
      },
      { label: "Count", value: "count" },
    ];

    it("offers no other pick, and ignores picking the current one", () => {
      const onReplace = vi.fn<(next: string) => void>();
      const menu = toReplaceMenu(
        items,
        { current: "digits", picked: ["digits", "parity"] },
        onReplace,
      );

      expect(menu.value).toStrictEqual(["digits"]);
      expect(menu.items[0]?.children).toStrictEqual([
        { label: "Digits", value: "digits" },
      ]);
      expect(menu.items[1]?.children).toBeUndefined();

      menu.onValueChange(["digits"]);

      expect(menu.items[1]?.children).toBeUndefined();
      expect(onReplace).not.toHaveBeenCalled();

      menu.onValueChange(["count"]);

      expect(onReplace).toHaveBeenCalledExactlyOnceWith("count");
    });
  });
});
