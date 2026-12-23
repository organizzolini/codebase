import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { listRows } from "../../query-menu-tree.utilities";

import { useQueryMenuPicks } from "./use-query-menu-picks";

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
});
