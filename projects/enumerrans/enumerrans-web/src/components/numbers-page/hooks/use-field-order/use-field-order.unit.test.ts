import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFieldOrder } from "./use-field-order";

const { orderFields } = renderHook(() => useFieldOrder()).result.current;

describe(useFieldOrder, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useFieldOrder());

    expect(result.current).toStrictEqual({
      orderFields: expect.any(Function) as unknown,
    });
  });

  it("orders fields by the selection, and leaves them without one", () => {
    const fields = [{ slug: "a" }, { slug: "b" }];

    expect(orderFields(fields, ["b", "a"])).toStrictEqual([
      { slug: "b" },
      { slug: "a" },
    ]);
    expect(orderFields(fields, undefined)).toStrictEqual(fields);
  });
});
