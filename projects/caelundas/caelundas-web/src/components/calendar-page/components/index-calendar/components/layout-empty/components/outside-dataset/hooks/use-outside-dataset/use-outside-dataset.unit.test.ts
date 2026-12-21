import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useOutsideDataset } from "./use-outside-dataset";

describe(useOutsideDataset, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOutsideDataset("UTC"));

    expect(result.current).toStrictEqual({ formatDate: expect.any(Function) });
  });

  it("writes a date in the data's time zone", () => {
    const { result } = renderHook(() => useOutsideDataset("Asia/Tokyo"));

    expect(result.current.formatDate(new Date("2026-01-01T20:00:00Z"))).toBe(
      "Jan 2, 2026",
    );
  });

  it("returns the same function across a rerender with the same zone", () => {
    const { rerender, result } = renderHook(() => useOutsideDataset("UTC"));
    const first = result.current.formatDate;

    rerender();

    expect(result.current.formatDate).toBe(first);
  });

  it("writes afresh when the zone changes", () => {
    const { rerender, result } = renderHook(
      ({ zone }) => useOutsideDataset(zone),
      { initialProps: { zone: "UTC" } },
    );

    rerender({ zone: "Asia/Tokyo" });

    expect(result.current.formatDate(new Date("2026-01-01T20:00:00Z"))).toBe(
      "Jan 2, 2026",
    );
  });
});
