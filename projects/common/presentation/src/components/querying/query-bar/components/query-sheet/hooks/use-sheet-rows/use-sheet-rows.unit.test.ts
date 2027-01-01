import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { NO_ICONS } from "../../../../query-bar.constants";

import { useSheetRows } from "./use-sheet-rows";

const { toRows } = renderHook(() => useSheetRows()).result.current;

const OPTIONS: Parameters<typeof toRows>[0] = {
  entries: [
    { label: "Sky", render: () => null },
    { label: "Page", render: () => null, strip: "page" },
    { label: "Layout", render: () => null, strip: "layout" },
    { label: "View", render: () => null, strip: "view" },
  ],
  icons: NO_ICONS,
  query: {
    display: [],
    grouping: { facets: ["color", "shape"] },
    layout: "table",
  },
  strips: ["filter", "group", "sort"],
};

describe(useSheetRows, () => {
  it("puts a page's own first, then the strips' order reversed", () => {
    expect(toRows(OPTIONS).map(({ name }) => name)).toStrictEqual([
      "Sky",
      "Page",
      "Filter",
      "Sort",
      "Group",
      "View",
      "Layout",
    ]);
  });

  it("says what each attribute strip has picked", () => {
    const rows = toRows({ ...OPTIONS, entries: [] });

    expect(rows.map(({ count, value }) => [count, value])).toStrictEqual([
      [0, "None"],
      [0, "None"],
      [2, "2 picked"],
    ]);
  });
});
