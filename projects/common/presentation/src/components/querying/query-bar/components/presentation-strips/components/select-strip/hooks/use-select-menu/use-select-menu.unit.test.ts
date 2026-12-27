import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG, EMPTY_QUERY } from "../../../../../../query-bar.fixtures";

import type {
  QueryCatalog,
  QueryState,
} from "../../../../../../query-bar.types";
import { useMenuNodes } from "../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { useSelectMenu } from "./use-select-menu";

const { toAttributeTree } = renderHook(() => useMenuNodes()).result.current;
const { toOptionChoices, toSelectMenu } = renderHook(() => useSelectMenu())
  .result.current;

// 🔐 Private Functions

/** The menu as the strip asks for it, with no attribute beneath another. */
function menuOf(
  catalog: QueryCatalog,
  selecting?: QueryState["selecting"],
): ReturnType<typeof toSelectMenu> {
  const { rows } = toAttributeTree(catalog.attributes, "select", "attribute:");

  return toSelectMenu(
    { catalog, onChange: () => {}, value: { ...EMPTY_QUERY, selecting } },
    toOptionChoices(catalog.attributes, rows),
  );
}

describe("select-strip.utilities", () => {
  describe("toSelectMenu", () => {
    it("offers the metrics last, and only when there are any", () => {
      const metrics = [{ name: "Mean", slug: "mean" }];
      const labels = (catalog: typeof CATALOG): string[] =>
        menuOf(catalog).items.map(({ label }) => label);

      expect(labels({ ...CATALOG, metrics })).toStrictEqual([
        "Fields",
        "Tags",
        "Metrics",
      ]);
      expect(labels(CATALOG)).toStrictEqual(["Fields", "Tags"]);
    });

    it("lists what is selected heading by heading, unknowns last", () => {
      const selecting = {
        attributes: ["prime", "gone", "digits"],
        metrics: ["mean"],
      };

      expect(menuOf(CATALOG, selecting).values).toStrictEqual([
        "attribute:digits",
        "attribute:prime",
        "attribute:gone",
        "metric:mean",
      ]);
    });

    it("branches by heading as first met, listing the rest at the top", () => {
      const select = { heading: "Parts" };
      const catalog = {
        ...CATALOG,
        attributes: [
          { name: "Stem", slug: "stem", strips: ["select" as const] },
          { name: "Root", select, slug: "root", strips: ["select" as const] },
          { name: "Gloss", slug: "gloss", strips: ["select" as const] },
          { name: "Ending", select, slug: "end", strips: ["select" as const] },
        ],
      };

      expect(
        menuOf(catalog).items.map(({ children, label }) => [
          label,
          children?.map((child) => child.label),
        ]),
      ).toStrictEqual([
        ["Stem", undefined],
        ["Parts", ["Root", "Ending"]],
        ["Gloss", undefined],
      ]);
      expect(
        menuOf(catalog, { attributes: ["gloss", "end", "stem"] }).values,
      ).toStrictEqual(["attribute:gloss", "attribute:stem", "attribute:end"]);
    });

    it("shows the note given for selecting in place of its own", () => {
      const catalog = {
        ...CATALOG,
        attributes: [
          {
            name: "Kind",
            note: "Its own",
            select: { note: "To select" },
            slug: "kind",
            strips: ["select" as const],
          },
        ],
      };

      expect(menuOf(catalog).items[0]?.note).toBe("To select");
    });
  });
});
