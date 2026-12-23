import { describe, expect, it, vi } from "vitest";

import {
  toCallerMenu,
  toGroupNodes,
  toLoadStatus,
  toNodes,
  toReplaceMenu,
  toSingle,
} from "./query-menu-nodes.utilities";

import type { QueryAttribute } from "../query-bar/query-bar.types";

describe("query menu nodes", () => {
  describe(toGroupNodes, () => {
    it("lists a group's filters beneath it, else loads them on opening", () => {
      expect(
        toGroupNodes(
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

  describe("an option's keywords", () => {
    it("go to its menu node", () => {
      expect(
        toNodes([{ keywords: ["body_mars"], name: "Mars", slug: "mars" }]),
      ).toMatchObject([{ keywords: ["body_mars"] }]);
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

    it("keeps the ellipsis off a branch over leaves alone", () => {
      const [group] = toGroupNodes(
        [
          {
            discrete: { options: [{ name: "A", slug: "a" }] },
            name: "G",
            slug: "g",
            strips: ["group"],
          },
        ],
        true,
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

  describe(toSingle, () => {
    it("hands over the one value, and nothing when there is none", () => {
      const onPick = vi.fn<(value: string) => void>();

      toSingle(onPick)(["a", "b"]);
      toSingle(onPick)([]);

      expect(onPick).toHaveBeenCalledExactlyOnceWith("a");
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

  describe(toCallerMenu, () => {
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
