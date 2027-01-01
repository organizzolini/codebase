import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useSheetView } from "./use-sheet-view";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";

const PLAIN: QueryState = { display: [], layout: "table" };
const JOINED: QueryState = {
  ...PLAIN,
  filtering: {
    rules: [{ either: "a", field: "color", operator: "IS", values: ["red"] }],
  },
};

describe(useSheetView, () => {
  it("waits for an or's query, then ends it once no rule carries it", () => {
    const { rerender, result } = renderHook(
      (query: QueryState) => useSheetView(query),
      { initialProps: PLAIN },
    );

    act(() => {
      result.current.setView({ either: "a", menu: "filter" });
    });

    expect(result.current.either).toBe("a");

    rerender(JOINED);
    rerender({ ...JOINED });

    expect(result.current.either).toBe("a");

    rerender(PLAIN);

    expect(result.current.view).toStrictEqual({ menu: "filter" });
  });
});
