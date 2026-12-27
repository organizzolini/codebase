import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useQueryMenuPicks } from "./use-query-menu-picks";
import { useMenuRows } from "../use-menu-rows/use-menu-rows";

const { listRows } = renderHook(() => useMenuRows()).result.current;

const ROWS = listRows([{ label: "One", value: "one" }], {
  open: [],
  query: "",
}).rows;

describe(useQueryMenuPicks, () => {
  it("picks a row, and shares nothing with no verb", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    const { result } = renderHook(() =>
      useQueryMenuPicks(ROWS, {
        limit: undefined,
        multiple: true,
        onValueChange,
        relations: undefined,
        value: [],
        verb: undefined,
      }),
    );

    for (const row of ROWS) {
      result.current.pick(row);
    }

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["one"]);
    expect(result.current.ellipsis).toBeUndefined();
    expect(result.current.reason).toBeUndefined();
  });

  it("leaves solo leaves out of a box that picks leaves", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    const rows = listRows(
      [
        {
          checkable: "leaves",
          children: [
            { label: "Total", value: "total" },
            { label: "Range", solo: true, value: "range" },
          ],
          label: "Minutes",
          value: "minutes",
        },
      ],
      { open: [], query: "" },
    ).rows;
    const { result } = renderHook(() =>
      useQueryMenuPicks(rows, {
        limit: { blocks: (added) => added.includes("range"), reason: "No." },
        multiple: true,
        onValueChange,
        relations: undefined,
        value: [],
        verb: undefined,
      }),
    );

    for (const row of rows) {
      result.current.pick(row);
    }

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["total"]);
    expect(result.current.reason).toBeUndefined();
  });
});
