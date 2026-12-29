import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ApiError } from "@codebase/presentation";

import { useNumbersFailure } from "./use-numbers-failure";

const { describeFailure } = renderHook(() => useNumbersFailure()).result
  .current;

describe(useNumbersFailure, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useNumbersFailure());

    expect(result.current).toStrictEqual({
      describeFailure: expect.any(Function) as unknown,
    });
  });

  describe(describeFailure, () => {
    it("retitles only what the API did not find", () => {
      expect(describeFailure(new ApiError("Gone.", "NOT_FOUND"))).toMatchObject(
        { title: "Not found" },
      );
      expect(
        describeFailure(new ApiError("Down.", "INTERNAL")),
      ).toBeUndefined();
      expect(describeFailure(new Error("Down."))).toBeUndefined();
    });
  });
});
