import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTableRow } from "./use-table-row";

const { placeRow } = renderHook(() => useTableRow()).result.current;

describe(useTableRow, () => {
  it("indents a row by its depth, a step for each heading over it", () => {
    expect(placeRow({ depth: 2 })).toStrictEqual({
      className: "[&>th]:ps-(--query-indent)",
      "data-depth": undefined,
      style: { "--query-indent": "3.5rem" },
    });
  });

  it("indents by the step given", () => {
    expect(placeRow({ depth: 2, indentStep: 1.25 }).style).toStrictEqual({
      "--query-indent": "3rem",
    });
  });

  it("sticks a pinned heading under those it is nested in, see-through", () => {
    const row = placeRow({ depth: 2, isPinned: true });

    expect(row["data-depth"]).toBe(2);
    expect(row.style.height).toBe("2.25rem");
    expect(row.style.top).toBe("4.5rem");
    expect(row.className).toContain("sticky");
    expect(row.className).toContain("hover:bg-transparent");
    expect(row.className).toContain("has-aria-expanded:bg-transparent");
    expect(row.className).not.toMatch(/(^| )bg-(muted|background)( |$)/u);
  });
});
