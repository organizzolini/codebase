import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useMenuNodes } from "./use-menu-nodes";

const { toCallerMenu, toNodes, toSingle } = renderHook(() => useMenuNodes())
  .result.current;

describe("query menu nodes", () => {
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

  describe("options with children", () => {
    const options = [
      { name: "Loose", slug: "loose" },
      { disabled: true, name: "One", slug: "one" },
      {
        children: [{ name: "Deep", slug: "deep" }],
        folder: true,
        name: "Folder",
        slug: "folder",
      },
    ];

    it("nests them beneath, a folder with no box", () => {
      expect(toNodes(options, "x:")).toMatchObject([
        { value: "x:loose" },
        { disabled: true, value: "x:one" },
        {
          checkable: false,
          children: [{ value: "x:deep" }],
          value: "x:folder",
        },
      ]);
    });
  });

  describe("an option's header", () => {
    it("goes to its menu node", () => {
      expect(
        toNodes([{ header: "Circle", name: "Disc", slug: "disc" }]),
      ).toMatchObject([{ header: "Circle" }]);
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

  describe("query menu picks", () => {
    describe("toChanges", () => {
      /** The rows a pick change reports: those added, then those removed. */
      const toToggled = (
        previous: readonly string[],
        next: string[],
      ): string[] => {
        const onChange = vi.fn<(next: string[], toggled: string[]) => void>();
        const caller = { items: [], onPick: undefined, picked: [] };
        const menu = toCallerMenu(
          { items: [], onChange, value: previous },
          caller,
        );
        menu.onValueChange(next);

        return onChange.mock.calls[0]?.[1] ?? [];
      };

      it("lists every value added and taken away, each once", () => {
        expect(toToggled(["a", "b", "b"], ["c", "d"])).toStrictEqual([
          "c",
          "d",
          "a",
          "b",
        ]);
        expect(toToggled(["a"], ["a"])).toStrictEqual([]);
      });
    });
  });
});
