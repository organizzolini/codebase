import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../../query-bar.fixtures";

import { toNumberFacet } from "./number-panel.utilities";

describe(toNumberFacet, () => {
  it("names a comparison in words, asking for its value", () => {
    const rule = { field: "digits", operator: "LTE", values: [] } as const;
    const facet = toNumberFacet(rule, {
      catalog: CATALOG,
      failedAttributes: [],
      index: 0,
      onLoadOptions: undefined,
      onRules: vi.fn<() => void>(),
      options: {},
      renderPanel: vi.fn<() => never>(),
      renderTextPanel: vi.fn<() => never>(),
      rules: [rule],
      targets: [],
      texts: new Set(),
      toLimit: () => undefined,
    });

    expect(facet.segments?.map((segment) => segment.label)).toStrictEqual([
      "is at most",
      "Enter...",
    ]);
  });
});
