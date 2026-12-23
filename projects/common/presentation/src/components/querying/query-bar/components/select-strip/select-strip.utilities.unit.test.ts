import { describe, expect, it } from "vitest";

import { CATALOG } from "../../query-bar.fixtures";

import { toSelectMenu } from "./select-strip.utilities";

describe("select-strip.utilities", () => {
  describe(toSelectMenu, () => {
    it("offers the metrics last, and only when there are any", () => {
      const metrics = [{ name: "Mean", slug: "mean" }];
      const labels = (catalog: typeof CATALOG): string[] =>
        toSelectMenu(catalog, undefined).items.map(({ label }) => label);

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

      expect(toSelectMenu(CATALOG, selecting).values).toStrictEqual([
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
        toSelectMenu(catalog, undefined).items.map(({ children, label }) => [
          label,
          children?.map((child) => child.label),
        ]),
      ).toStrictEqual([
        ["Stem", undefined],
        ["Parts", ["Root", "Ending"]],
        ["Gloss", undefined],
      ]);
      expect(
        toSelectMenu(catalog, { attributes: ["gloss", "end", "stem"] }).values,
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

      expect(toSelectMenu(catalog, undefined).items[0]?.note).toBe("To select");
    });
  });
});
