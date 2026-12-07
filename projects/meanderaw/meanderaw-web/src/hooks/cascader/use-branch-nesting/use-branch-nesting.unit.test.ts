import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useBranchNesting } from "./use-branch-nesting";

const { humanizeCategory } = renderHook(() => useBranchNesting()).result
  .current;

describe(useBranchNesting, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useBranchNesting());

    expect(result.current).toStrictEqual({
      humanizeCategory: expect.any(Function) as unknown,
      nestBranches: expect.any(Function) as unknown,
    });
  });

  describe(humanizeCategory, () => {
    it("raises the first letter and spaces dashes and underscores", () => {
      expect(humanizeCategory("shape")).toBe("Shape");
      expect(humanizeCategory("path-and_loop")).toBe("Path and loop");
    });
  });
});
