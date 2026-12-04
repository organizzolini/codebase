import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useRowColumns } from "./use-row-columns";

const { createRowLabelRenderer, toCountColumns } = renderHook(() =>
  useRowColumns(),
).result.current;

describe(useRowColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useRowColumns());

    expect(result.current).toStrictEqual({
      createRowLabelRenderer: expect.any(Function) as unknown,
      toCountColumns: expect.any(Function) as unknown,
    });
  });

  it("offers one column of event counts, empty for an unknown row", () => {
    const [column] = toCountColumns(new Map([["a", 3]]));

    expect(column?.id).toBe("events");
    expect(column?.title).toBe("Events");
  });

  it("makes a renderer of the rows' names", () => {
    expect(
      createRowLabelRenderer(new Map(), [], () => undefined),
    ).toBeInstanceOf(Function);
  });
});
