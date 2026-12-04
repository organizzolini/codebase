import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTagEditor } from "./use-tag-editor";

describe(useTagEditor, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useTagEditor());

    expect(result.current).toStrictEqual({
      describeHandle: expect.any(Function) as unknown,
      showsPickCount: expect.any(Function) as unknown,
    });
  });
});
