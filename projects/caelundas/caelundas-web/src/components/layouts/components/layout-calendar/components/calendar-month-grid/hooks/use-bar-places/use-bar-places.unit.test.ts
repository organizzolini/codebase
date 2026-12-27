import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useBarPlaces } from "./use-bar-places";

const MONTH = { first: "2026-03-01", last: "2026-03-31" };
const WEEKS = [{ span: { first: "2026-03-01", last: "2026-03-07" } }];

describe(useBarPlaces, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useBarPlaces(MONTH, WEEKS));

    expect(result.current).toStrictEqual({ places: expect.any(Array) });
  });
});
