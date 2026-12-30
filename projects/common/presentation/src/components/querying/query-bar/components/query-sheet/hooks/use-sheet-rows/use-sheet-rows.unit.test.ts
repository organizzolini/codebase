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
  isReversed: false,
  query: {
    display: [],
    grouping: { levels: ["color", "shape"] },
    layout: "table",
  },
  strips: ["filter", "group", "sort"],
};
const DESKTOP = ["Layout", "View", "Group", "Sort", "Filter", "Page", "Sky"];

describe(useSheetRows, () => {
  it("puts the strips in a desktop's order, a page's own last", () => {
    expect(toRows(OPTIONS).map(({ name }) => name)).toStrictEqual(DESKTOP);
  });

  it("reverses that order for a phone", () => {
    expect(
      toRows({ ...OPTIONS, isReversed: true }).map(({ name }) => name),
    ).toStrictEqual([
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
      [2, "2 picked"],
      [0, "None"],
      [0, "None"],
    ]);
  });
});
