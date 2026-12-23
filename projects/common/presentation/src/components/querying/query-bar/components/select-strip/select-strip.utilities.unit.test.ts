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

    it("lists what is selected by kind", () => {
      const selecting = {
        attributes: ["prime", "digits"],
        metrics: ["mean"],
      };

      expect(toSelectMenu(CATALOG, selecting).values).toStrictEqual([
        "field:digits",
        "tag:prime",
        "metric:mean",
      ]);
    });
  });
});
