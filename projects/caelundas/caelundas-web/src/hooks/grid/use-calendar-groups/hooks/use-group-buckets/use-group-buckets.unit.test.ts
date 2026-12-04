import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useGroupBuckets } from "./use-group-buckets";

describe(useGroupBuckets, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupBuckets());

    expect(result.current).toStrictEqual({
      collectBuckets: expect.any(Function) as unknown,
      createGroupOf: expect.any(Function) as unknown,
    });
  });
});
