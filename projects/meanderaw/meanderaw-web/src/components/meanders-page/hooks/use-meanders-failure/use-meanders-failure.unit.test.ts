import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ApiError } from "@codebase/presentation";

import { useMeandersFailure } from "./use-meanders-failure";

const { describeFailure } = renderHook(() => useMeandersFailure()).result
  .current;

describe(useMeandersFailure, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useMeandersFailure());

    expect(result.current).toStrictEqual({
      describeFailure: expect.any(Function) as unknown,
    });
  });

  describe(describeFailure, () => {
    it.each(["NOT_FOUND", "BAD_USER_INPUT"])(
      "offers the way back from a refused query: %s",
      (code) => {
        expect(
          describeFailure(new ApiError("No.", code))?.action,
        ).toBeDefined();
      },
    );

    it("leaves any other failure as it is", () => {
      expect(describeFailure(new Error("No."))).toBeUndefined();
    });
  });
});
