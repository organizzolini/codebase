import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { useMasonry } from "./use-masonry";

const { dealColumns, keyOf } = renderHook(() => useMasonry()).result.current;

describe(useMasonry, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMasonry());

    expect(result.current).toStrictEqual({
      dealColumns: expect.any(Function) as unknown,
      keyOf: expect.any(Function) as unknown,
    });
  });

  it("is one column for fewer than one", () => {
    expect(dealColumns(["a", "b"], 0)).toStrictEqual([["a", "b"]]);
  });

  it("keeps each card in its column when more are added at the end", () => {
    expect(dealColumns(["a", "b", "c"], 2)).toStrictEqual([["a", "c"], ["b"]]);
    expect(dealColumns(["a", "b", "c", "d", "e"], 2)).toStrictEqual([
      ["a", "c", "e"],
      ["b", "d"],
    ]);
  });

  it("reads the key of a card, empty for text", () => {
    expect(keyOf(createElement("div", { key: "card-1" }))).toBe("card-1");
    expect(keyOf("text")).toBe("");
  });
});
