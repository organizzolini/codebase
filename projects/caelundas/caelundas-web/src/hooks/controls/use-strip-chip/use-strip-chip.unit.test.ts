import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useStripChip } from "./use-strip-chip";

describe(useStripChip, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStripChip("Name", "ASC"));

    expect(result.current).toStrictEqual({
      ariaLabel: expect.any(String),
      Arrow: expect.anything(),
      name: "ascending",
      reverseTo: "DESC",
    });
  });

  it("names nothing for a chip with no direction", () => {
    const { result } = renderHook(() => useStripChip("Name", undefined));

    expect(result.current).toBeUndefined();
  });

  it("names a direction, its button label and where Reverse turns", () => {
    const asc = renderHook(() => useStripChip("Name", "ASC")).result.current;
    const desc = renderHook(() => useStripChip("Name", "DESC")).result.current;

    expect(asc).toMatchObject({
      ariaLabel: "Sorted by Name, ascending",
      name: "ascending",
      reverseTo: "DESC",
    });
    expect(desc).toMatchObject({ name: "descending", reverseTo: "ASC" });
  });
});
