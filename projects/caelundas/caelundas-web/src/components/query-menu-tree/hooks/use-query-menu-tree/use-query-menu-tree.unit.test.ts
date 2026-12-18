import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuTree } from "./use-query-menu-tree";

import type { QueryMenuRow } from "./hooks/use-query-menu-rows/use-query-menu-rows.types";
import type {
  QueryMenuTreeModel,
  UseQueryMenuTreeResult,
} from "./use-query-menu-tree.types";
import type { CascaderNode } from "@codebase/presentation";
import type { Mock } from "vitest";

const ITEMS: CascaderNode[] = [
  {
    children: [
      { label: "New", value: "new" },
      { label: "Full", value: "full" },
    ],
    label: "Lunar",
    value: "lunar",
  },
  { label: "Solar", value: "solar" },
];

interface SetUp {
  onValueChange: Mock<(value: string[]) => void>;
  result: { current: UseQueryMenuTreeResult };
  rows: QueryMenuRow[];
  tree: QueryMenuTreeModel;
}

/**
 * The drawn row at a position, which a test knows is there.
 */
function rowAt(rows: readonly QueryMenuRow[], index: number): QueryMenuRow {
  const row = rows[index];

  if (row === undefined) {
    throw new Error(`No row at ${String(index)}`);
  }

  return row;
}

/**
 * Builds a tree's model on the items, with the picks and callback given; the Lunar branch is open.
 */
function setUp(
  options: Readonly<{
    branchBoxes?: boolean;
    multiple?: boolean;
    parentBoxes?: boolean;
    selectable?: (node: CascaderNode) => boolean;
    value?: string[];
    verb?: string;
  }> = {},
): SetUp {
  const onValueChange = vi.fn<(value: string[]) => void>();
  const { result } = renderHook(() => useQueryMenuTree());
  const tree = result.current.createTreeModel(ITEMS, {
    branchBoxes: options.branchBoxes,
    cascade: false,
    multiple: options.multiple ?? true,
    onValueChange,
    parentBoxes: options.parentBoxes,
    selectable: options.selectable,
    value: options.value ?? [],
    verb: options.verb,
  });
  const rows = result.current.listRows(ITEMS, {
    keep: tree.keep,
    open: ["lunar"],
    query: "",
  });

  return { onValueChange, result, rows, tree };
}

describe(useQueryMenuTree, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryMenuTree());

    expect(result.current).toStrictEqual({
      ...result.current,
      createTreeModel: expect.any(Function),
    });
    expect({
      items: typeof result.current.findAncestorValues,
      keys: typeof result.current.findLeftTarget,
      model: typeof result.current.createTreeModel,
      picks: typeof result.current.toPickModel,
      rows: typeof result.current.listRows,
    }).toStrictEqual({
      items: "function",
      keys: "function",
      model: "function",
      picks: "function",
      rows: "function",
    });
  });

  it("reads the rows above a pick and settles it through the same hook", () => {
    const { result } = renderHook(() => useQueryMenuTree());
    const model = result.current.toPickModel(ITEMS, {
      branchBoxes: undefined,
      branchTags: undefined,
      cascade: false,
      selectable: undefined,
      value: ["new"],
    });

    expect(result.current.findAncestorValues(ITEMS, ["new"])).toStrictEqual([
      "lunar",
    ]);
    expect(model.shown).toStrictEqual(["new"]);
  });

  describe("pressing a row", () => {
    it("picks a leaf and reports the picks", () => {
      const { onValueChange, rows, tree } = setUp({ value: ["solar"] });
      const toggleOpen = vi.fn<() => void>();

      tree.pressRow(rowAt(rows, 1), toggleOpen);

      expect(onValueChange).toHaveBeenCalledWith(["solar", "new"]);
      expect(toggleOpen).not.toHaveBeenCalled();
    });

    it("clears a leaf that is picked", () => {
      const { onValueChange, rows, tree } = setUp({ value: ["new"] });

      tree.pressRow(rowAt(rows, 1), vi.fn<() => void>());

      expect(onValueChange).toHaveBeenCalledWith([]);
    });

    it("opens a parent that has boxes of its own, and picks nothing", () => {
      const { onValueChange, rows, tree } = setUp({ parentBoxes: true });
      const toggleOpen = vi.fn<() => void>();

      tree.pressRow(rowAt(rows, 0), toggleOpen);

      expect(toggleOpen).toHaveBeenCalledTimes(1);
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("picks the one row in a list of one", () => {
      const { onValueChange, rows, tree } = setUp({ multiple: false });

      tree.pressRow(rowAt(rows, 2), vi.fn<() => void>());

      expect(onValueChange).toHaveBeenCalledWith(["full"]);
    });
  });

  describe("a row's controls", () => {
    it("ticks a leaf that is picked and draws no box on a parent without boxes", () => {
      const { rows, tree } = setUp({ value: ["new"] });

      expect(tree.modelOf(rowAt(rows, 1)).control?.state).toBe("checked");
      expect(tree.modelOf(rowAt(rows, 2)).control?.state).toBe("unchecked");
      expect(tree.modelOf(rowAt(rows, 0)).control).toBeUndefined();
    });

    it("draws a branch box indeterminate when only some of its rows are picked, checked when all are", () => {
      const some = setUp({ branchBoxes: true, value: ["new"] });
      const all = setUp({ branchBoxes: true, value: ["new", "full"] });
      const none = setUp({ branchBoxes: true });

      expect(some.tree.modelOf(rowAt(some.rows, 0)).control?.state).toBe(
        "indeterminate",
      );
      expect(all.tree.modelOf(rowAt(all.rows, 0)).control?.state).toBe(
        "checked",
      );
      expect(none.tree.modelOf(rowAt(none.rows, 0)).control?.state).toBe(
        "unchecked",
      );
    });

    it("gives a parent a box of its own that picks it alone, never its leaves", () => {
      const { onValueChange, rows, tree } = setUp({
        parentBoxes: true,
        selectable: () => true,
        value: ["new"],
      });
      const control = tree.modelOf(rowAt(rows, 0)).control;

      expect(control?.state).toBe("unchecked");

      control?.onToggle?.();

      expect(onValueChange).toHaveBeenCalledWith(["new", "lunar"]);
    });

    it("draws a radio for a row that asks for one, among boxes", () => {
      const { result } = renderHook(() => useQueryMenuTree());
      const items: CascaderNode[] = [
        { label: "All", radio: true, value: "all" },
        { label: "Colors", value: "colors" },
      ];
      const tree = result.current.createTreeModel(items, {
        cascade: false,
        multiple: true,
        onValueChange: vi.fn<(value: string[]) => void>(),
        value: [],
      });
      const rows = result.current.listRows(items, {
        keep: tree.keep,
        open: [],
        query: "",
      });

      expect(tree.modelOf(rowAt(rows, 0)).control?.isRadio).toBe(true);
      expect(tree.modelOf(rowAt(rows, 1)).control?.isRadio).toBe(false);
    });

    it("gives a row its input, and no control or pick", () => {
      const { result } = renderHook(() => useQueryMenuTree());
      const items: CascaderNode[] = [{ label: "Opacity", value: "opacity" }];
      const input = {
        kind: "color",
        onValueChange: vi.fn<(value: string) => void>(),
        value: "#ffffff",
      } as const;
      const onValueChange = vi.fn<(value: string[]) => void>();
      const tree = result.current.createTreeModel(items, {
        cascade: false,
        inputs: { opacity: input },
        multiple: true,
        onValueChange,
        value: [],
      });
      const rows = result.current.listRows(items, {
        keep: tree.keep,
        open: [],
        query: "",
      });
      const model = tree.modelOf(rowAt(rows, 0));

      tree.pressRow(rowAt(rows, 0), vi.fn<() => void>());

      expect(model.input).toBe(input);
      expect(model.control).toBeUndefined();
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it("counts the leaves picked beneath a parent, none when none is", () => {
      const picked = setUp({ parentBoxes: true, value: ["new"] });
      const none = setUp({ parentBoxes: true });

      expect(picked.tree.modelOf(rowAt(picked.rows, 0)).counts).toBe("1/2");
      expect(none.tree.modelOf(rowAt(none.rows, 0)).counts).toBeUndefined();
    });

    it("counts a leaf by the text trailing it, such as the rows a page covers", () => {
      const { result } = renderHook(() => useQueryMenuTree());
      const items: CascaderNode[] = [
        { label: "Page 1", trailing: "1–25", value: "1" },
        { label: "Page 2", value: "2" },
      ];
      const tree = result.current.createTreeModel(items, {
        cascade: false,
        multiple: false,
        onValueChange: vi.fn<(value: string[]) => void>(),
        value: ["1"],
      });
      const rows = result.current.listRows(items, {
        keep: tree.keep,
        open: [],
        query: "",
      });

      expect(tree.modelOf(rowAt(rows, 0)).counts).toBe("1–25");
      expect(tree.modelOf(rowAt(rows, 1)).counts).toBeUndefined();
    });

    it("gives a parent an ellipsis that picks its leaves, given a verb", () => {
      const { onValueChange, rows, tree } = setUp({
        parentBoxes: true,
        verb: "Group",
      });
      const ellipsis = tree.modelOf(rowAt(rows, 0)).ellipsis;

      expect(ellipsis?.states.leaves).toBe("unchecked");

      ellipsis?.onSelect("leaves");

      expect(onValueChange).toHaveBeenCalledWith(["new", "full"]);
      expect(tree.modelOf(rowAt(rows, 1)).ellipsis).toBeUndefined();
    });
  });

  describe("a plain branch", () => {
    it("has no ellipsis, since its items are no tags to act on", () => {
      const { result } = renderHook(() => useQueryMenuTree());
      const items: CascaderNode[] = [
        {
          children: [{ label: "Name", value: "NAME" }],
          data: { folder: true, plain: true },
          label: "Metrics",
          value: "metrics",
        },
      ];
      const tree = result.current.createTreeModel(items, {
        cascade: false,
        multiple: true,
        onValueChange: vi.fn<(value: string[]) => void>(),
        value: [],
        verb: "Sort",
      });
      const rows = result.current.listRows(items, {
        keep: tree.keep,
        open: [],
        query: "",
      });

      expect(tree.modelOf(rowAt(rows, 0)).ellipsis).toBeUndefined();
    });

    it("omits controls on action rows and keeps radio branches free of indeterminate states", () => {
      const { result } = renderHook(() => useQueryMenuTree());
      const items: CascaderNode[] = [
        {
          children: [{ label: "Pie divisions", value: "signs:pie" }],
          label: "All signs",
          radio: true,
          value: "signs:all",
        },
        {
          children: [
            { data: { action: true }, label: "Focus Sun", value: "focus:sun" },
          ],
          data: { folder: true },
          label: "Focus",
          value: "branch:focus",
        },
      ];
      const tree = result.current.createTreeModel(items, {
        branchBoxes: true,
        cascade: false,
        multiple: true,
        onValueChange: vi.fn<(value: string[]) => void>(),
        selectable: (node) =>
          node.value === "signs:all" || (node.children ?? []).length === 0,
        value: ["signs:pie"],
      });
      const rows = result.current.listRows(items, {
        keep: tree.keep,
        open: ["signs:all", "branch:focus"],
        query: "",
      });

      expect(tree.modelOf(rowAt(rows, 0)).control).toStrictEqual({
        isRadio: true,
        onToggle: undefined,
        state: "unchecked",
      });
      expect(tree.modelOf(rowAt(rows, 2)).control).toBeUndefined();
      expect(tree.modelOf(rowAt(rows, 3)).control).toBeUndefined();
    });
  });

  describe("keys", () => {
    it("moves the highlight down and up the drawn rows", () => {
      const { result, rows } = setUp();
      const state = { items: ITEMS, open: ["lunar"], query: "", rows };

      expect(
        result.current.readKey("ArrowDown", { ...state, highlighted: "lunar" }),
      ).toStrictEqual({ kind: "highlight", value: "new" });
      expect(
        result.current.readKey("ArrowUp", { ...state, highlighted: "new" }),
      ).toStrictEqual({ kind: "highlight", value: "lunar" });
    });

    it("presses the highlighted row on Enter, and nothing with none", () => {
      const { result, rows } = setUp();
      const state = { items: ITEMS, open: ["lunar"], query: "", rows };

      expect(
        result.current.readKey("Enter", { ...state, highlighted: "solar" }),
      ).toStrictEqual({ kind: "press", value: "solar" });
      expect(
        result.current.readKey("Enter", { ...state, highlighted: undefined }),
      ).toBeUndefined();
    });

    it("opens a closed parent on Right", () => {
      const { result } = setUp();
      const closed = result.current.listRows(ITEMS, {
        keep: () => true,
        open: [],
        query: "",
      });

      expect(
        result.current.readKey("ArrowRight", {
          highlighted: "lunar",
          items: ITEMS,
          open: [],
          query: "",
          rows: closed,
        }),
      ).toStrictEqual({ kind: "open", value: "lunar" });
    });

    it("closes the parent on Left from a leaf, and an open parent itself", () => {
      const { result, rows } = setUp();
      const state = { items: ITEMS, open: ["lunar"], query: "", rows };

      expect(
        result.current.readKey("ArrowLeft", { ...state, highlighted: "full" }),
      ).toStrictEqual({ kind: "close", parent: "lunar" });
      expect(
        result.current.readKey("ArrowLeft", {
          ...state,
          highlighted: "lunar",
        }),
      ).toStrictEqual({ kind: "close", parent: "lunar" });
      expect(
        result.current.readKey("ArrowLeft", { ...state, highlighted: "solar" }),
      ).toBeUndefined();
    });

    it("leaves Left and Right to the search box while it holds text", () => {
      const { result, rows } = setUp();

      expect(
        result.current.readKey("ArrowLeft", {
          highlighted: "full",
          items: ITEMS,
          open: ["lunar"],
          query: "f",
          rows,
        }),
      ).toBeUndefined();
    });
  });
});
