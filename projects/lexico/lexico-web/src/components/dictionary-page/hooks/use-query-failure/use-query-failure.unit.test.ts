import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@codebase/presentation";

import { useQueryFailure } from "./use-query-failure";

const { describeFailure } = renderHook(() => useQueryFailure()).result.current;

describe(useQueryFailure, () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("offers the way back only for a slug nothing is named", () => {
    expect(describeFailure(new ApiError("No.", "NOT_FOUND"))?.title).toBe(
      "Not found",
    );
    expect(describeFailure(new Error("Down."))).toBeUndefined();
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useQueryFailure());

    expect(result.current).toStrictEqual({
      describeFailure: expect.any(Function) as unknown,
    });
  });
});
