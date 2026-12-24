import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../query-bar.fixtures";

import { toFieldFacet } from "./number-panel.utilities";

describe(toFieldFacet, () => {
  it("draws the operator and value buttons of an unfinished rule", () => {
    const rule = { field: "digits", operator: "gte", values: [] } as const;
    const facet = toFieldFacet(rule, {
      catalog: CATALOG,
      failedGroups: [],
      index: 0,
      onLoadFilters: undefined,
      onRules: () => {},
      options: {},
      renderPanel: () => {
        throw new Error("A comparison draws no range.");
      },
      rules: [rule],
      targets: [],
      toLimit: () => undefined,
    });

    expect(facet.segments?.map(({ label }) => label)).toStrictEqual([
      "is at least",
      "Enter...",
    ]);
  });
});
