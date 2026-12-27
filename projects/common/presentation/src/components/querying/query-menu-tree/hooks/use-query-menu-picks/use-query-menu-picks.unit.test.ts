import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useMenuRows } from "../use-menu-rows/use-menu-rows";

import { useQueryMenuPicks } from "./use-query-menu-picks";

const { listRows } = renderHook(() => useMenuRows()).result.current;

const ROWS = listRows([{ label: "One", value: "one" }], {
  open: [],
  query: "",
}).rows;

describe(useQueryMenuPicks, () => {
  it("picks a row", () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    const { result } = renderHook(() =>
      useQueryMenuPicks(ROWS, {
        limit: undefined,
        multiple: true,
        onValueChange,
        value: [],
      }),
    );

    for (const row of ROWS) {
      result.current.pick(row);
    }

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["one"]);
    expect(result.current.reason).toBeUndefined();
  });
});
