import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryStripFacet } from "./use-query-strip-facet";

import type { CascaderNode } from "@codebase/presentation";

const ITEMS: CascaderNode[] = [
  {
    children: [
      { label: "Planet", value: "planet" },
      { label: "Point", value: "point" },
    ],
    label: "Body",
    value: "body",
  },
  { label: "Sign", value: "sign" },
];

const { createFacetMenu, createMenuModel, createTagsMenu } = renderHook(() =>
  useQueryStripFacet(),
).result.current;

describe(useQueryStripFacet, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useQueryStripFacet());

    expect(result.current).toStrictEqual({
      createEllipsis: expect.any(Function),
      createFacetMenu: expect.any(Function),
      createMenuModel: expect.any(Function),
      createPanel: expect.any(Function),
      createSegmentButton: expect.any(Function),
      createTagsMenu: expect.any(Function),
      keepHiddenValues: expect.any(Function),
    });
  });

  describe("createFacetMenu", () => {
    it("lists the whole tree, with the facet's values picked", () => {
      const menu = createFacetMenu(ITEMS, {
        defaultExpanded: ["body"],
        onPick: () => {},
        value: ["sign"],
      });

      expect(menu.items).toBe(ITEMS);
      expect(menu.value).toStrictEqual(["sign"]);
      expect(menu.defaultExpanded).toStrictEqual(["body"]);
    });

    it("opens the branches above the picked row", () => {
      const menu = createFacetMenu(ITEMS, {
        onPick: () => {},
        value: ["planet"],
      });

      expect(menu.defaultExpanded).toStrictEqual(["body"]);
    });

    it("hands on the row newly picked", () => {
      const onPick = vi.fn<(picked: string) => void>();
      const menu = createFacetMenu(ITEMS, { onPick, value: ["sign"] });

      menu.onValueChange(["sign", "planet"]);

      expect(onPick).toHaveBeenCalledExactlyOnceWith("planet");
    });

    it("hands on nothing when the row picked is cleared", () => {
      const onPick = vi.fn<(picked: string) => void>();
      const menu = createFacetMenu(ITEMS, { onPick, value: ["sign"] });

      menu.onValueChange([]);

      expect(onPick).not.toHaveBeenCalled();
    });
  });

  describe("createTagsMenu", () => {
    it("opens the branches above the ticked rows, and those asked for, once each", () => {
      const menu = createTagsMenu(ITEMS, {
        defaultExpanded: ["body", "sign"],
        onPick: () => {},
        value: ["planet"],
      });

      expect(menu.defaultExpanded).toStrictEqual(["body", "sign"]);
      expect(menu.many).toBe(true);
    });

    it("opens only the branches above the ticked rows when none is asked for", () => {
      const menu = createTagsMenu(ITEMS, {
        onPick: () => {},
        value: ["planet"],
      });

      expect(menu.defaultExpanded).toStrictEqual(["body"]);
    });

    it("hands on every row ticked", () => {
      const onPick = vi.fn<(ticked: string[]) => void>();
      const menu = createTagsMenu(ITEMS, { onPick, value: [] });

      menu.onValueChange(["sign", "planet"]);

      expect(onPick).toHaveBeenCalledExactlyOnceWith(["sign", "planet"]);
    });
  });

  describe("createMenuModel", () => {
    it("makes a one-row menu a tree of round radios", () => {
      const menu = createFacetMenu(ITEMS, {
        onPick: () => {},
        value: ["sign"],
      });
      const model = createMenuModel(menu, "Sort by...");

      expect(model).toMatchObject({
        branchBoxes: false,
        branchTags: false,
        cascade: false,
        placeholder: "Sort by...",
        radio: true,
        value: ["sign"],
      });
      expect(model.items).toBe(ITEMS);
    });

    it("makes a several-tag menu a tree of boxes and branch tags", () => {
      const menu = createTagsMenu(ITEMS, { onPick: () => {}, value: [] });

      expect(createMenuModel(menu, "Group by...")).toMatchObject({
        branchBoxes: true,
        branchTags: true,
        radio: false,
      });
    });
  });

  describe("createSegmentButton", () => {
    const { createSegmentButton } = renderHook(() => useQueryStripFacet())
      .result.current;

    it("hands a button its class name", () => {
      expect(
        createSegmentButton({ className: "truncate", label: "March" }),
      ).toMatchObject({ buttonClassName: "truncate", label: "March" });
    });

    it("adds no class name when it has none", () => {
      expect(createSegmentButton({ label: "March" })).not.toHaveProperty(
        "buttonClassName",
      );
    });
  });
});
