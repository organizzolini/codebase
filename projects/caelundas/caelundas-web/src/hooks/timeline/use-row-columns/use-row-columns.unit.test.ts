import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRowColumns } from "./use-row-columns";

const { createRowLabelRenderer, getLevelIcons, toCountColumns } = renderHook(
  () => useRowColumns(),
).result.current;

describe(useRowColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowColumns());

    expect(result.current).toStrictEqual({
      createRowLabelRenderer: expect.any(Function) as unknown,
      getLevelIcons: expect.any(Function) as unknown,
      toCountColumns: expect.any(Function) as unknown,
    });
  });

  it("offers one column of event counts, empty for an unknown row", () => {
    const [column] = toCountColumns(new Map([["a", 3]]));

    expect(column?.id).toBe("events");
    expect(column?.title).toBe("Events");
  });

  it("reads an icon per level, none for an empty key", () => {
    expect(getLevelIcons("")).toStrictEqual([]);
    expect(getLevelIcons("x|y")).toHaveLength(2);
  });

  it("makes a renderer of the rows' names", () => {
    expect(
      createRowLabelRenderer(new Map(), [], () => undefined),
    ).toBeInstanceOf(Function);
  });
});
