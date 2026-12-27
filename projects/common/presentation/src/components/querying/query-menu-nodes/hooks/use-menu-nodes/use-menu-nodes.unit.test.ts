import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type {
  QueryAttribute,
  QueryAttributeRow,
} from "../../../query-bar/query-bar.types";
import { useMenuNodes } from "./use-menu-nodes";

const {
  toAttributeTree,
  toCallerMenu,
  toGroupRows,
  toLoadStatus,
  toNodes,
  toReplaceMenu,
  toSingle,
} = renderHook(() => useMenuNodes()).result.current;

describe("query menu nodes", () => {
  describe(toGroupRows, () => {
    it("lists a group's filters beneath it, else loads them on opening", () => {
      expect(
        toNodes(
          toGroupRows(
            [
              {
                discrete: { options: [{ name: "Even", slug: "even" }] },
                name: "Parity",
                slug: "parity",
                strips: ["group"],
              },
              {
                discrete: {},
                name: "Primes",
                slug: "primes",
                strips: ["group"],
              },
            ],
            true,
          ),
        ),
      ).toMatchObject([
        {
          checkable: true,
          children: [{ label: "Even", value: "parity/even" }],
          lazy: false,
          value: "parity",
        },
        { children: undefined, lazy: true, value: "primes" },
      ]);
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

  describe("options with categories and children", () => {
    const options = [
      { name: "Loose", slug: "loose" },
      { category: "Kinds", disabled: true, name: "One", slug: "one" },
      {
        children: [{ name: "Deep", slug: "deep" }],
        folder: true,
        name: "Folder",
        slug: "folder",
      },
      { category: "Kinds", name: "Two", slug: "two" },
    ];

    it("lists a category open where it first appears", () => {
      expect(toNodes(options, "x:")).toMatchObject([
        { value: "x:loose" },
        {
          children: [{ disabled: true, value: "x:one" }, { value: "x:two" }],
          defaultOpen: true,
          label: "Kinds",
          value: "category:x:Kinds",
        },
        {
          checkable: false,
          children: [{ value: "x:deep" }],
          value: "x:folder",
        },
      ]);
    });

    it("keeps a solo option out of a branch's bulk picks", () => {
      const [group] = toNodes([
        {
          children: [
            { name: "A", slug: "a" },
            { name: "Rest", slug: "rest", solo: true },
          ],
          folder: true,
          name: "G",
          slug: "g",
        },
      ]);

      expect(group?.children).toMatchObject([
        { value: "a" },
        { solo: true, value: "rest" },
      ]);
    });

    it("keeps the ellipsis off a branch over leaves alone", () => {
      const [group] = toNodes(
        toGroupRows(
          [
            {
              discrete: { options: [{ name: "A", slug: "a" }] },
              name: "G",
              slug: "g",
              strips: ["group"],
            },
          ],
          true,
        ),
      );

      expect(group?.plain).toBe(true);
    });

    it("drops a category emptied by others' picks from a replace menu", () => {
      const picks = { current: "loose", picked: ["loose", "one", "two"] };

      expect(
        toReplaceMenu(toNodes(options), picks, () => {}).items.map(
          (node) => node.value,
        ),
      ).toStrictEqual(["loose", "folder"]);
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

  it("draws a nesting pick as a leaf once all it nests are picked", () => {
    const nested = { label: "B", value: "b" };
    const items = [
      {
        checkable: true,
        children: [nested],
        label: "A",
        nests: true,
        value: "a",
      },
      nested,
    ];
    const picks = { current: "c", picked: ["b", "c"] };

    expect(toReplaceMenu(items, picks, () => {}).items).toStrictEqual([
      { label: "A", nests: true, value: "a" },
    ]);
  });

  describe(toLoadStatus, () => {
    it("says only an absent group of filters is loading or failed", () => {
      const group: QueryAttribute = {
        discrete: {},
        name: "Primes",
        slug: "primes",
        strips: ["group"],
      };

      expect(toLoadStatus(group, [])).toBe("Loading…");
      expect(toLoadStatus(group, ["primes"])).toBe("Could not load");
      expect(
        toLoadStatus({ ...group, discrete: { options: [] } }, []),
      ).toBeUndefined();
      expect(toLoadStatus(undefined, [])).toBeUndefined();
    });
  });

  describe(toAttributeTree, () => {
    const strips = ["sort" as const];
    const all: QueryAttributeRow[] = [
      { name: "A", parents: ["b"], slug: "a", strips },
      { name: "B", parents: ["a", "b", "c"], slug: "b", strips },
    ];

    it("drops an unknown parent and any closing a cycle", () => {
      expect(toAttributeTree(all, "sort").nodes).toMatchObject([
        { children: [{ value: "a" }], value: "b" },
      ]);
    });

    it("leaves out a parent with nothing offered beneath it", () => {
      expect(toAttributeTree(all, "group").rows).toStrictEqual([]);
    });
  });

  describe("an option's keywords", () => {
    it("go to its menu node", () => {
      expect(
        toNodes([{ keywords: ["body_mars"], name: "Mars", slug: "mars" }]),
      ).toMatchObject([{ keywords: ["body_mars"] }]);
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

  describe("toCallerMenu", () => {
    it("values the caller's rows apart, and hands each side its own", () => {
      const onPick = vi.fn<(values: readonly string[]) => void>();
      const onCatalog = vi.fn<(next: string[], toggled: string[]) => void>();
      const row = { label: "Leo", value: "leo" };
      const menu = toCallerMenu(
        { items: [row], onChange: onCatalog, value: [] },
        {
          items: [{ children: [row], label: "Figures", value: "figures" }],
          onPick,
          picked: ["leo"],
        },
      );
      const value = menu.items[1]?.children?.[0]?.value ?? "";

      expect(menu.value).toStrictEqual([value]);
      expect(value).not.toBe("leo");

      menu.onValueChange(["leo"]);

      expect(onPick).toHaveBeenCalledExactlyOnceWith(["leo"]);
      expect(onCatalog).toHaveBeenCalledExactlyOnceWith(["leo"], ["leo"]);
    });
  });
});
