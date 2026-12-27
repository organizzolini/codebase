import { renderHook } from "@testing-library/react";
/* cspell:words rosarum */
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@codebase/presentation";

import { useDictionaryFailure } from "./use-dictionary-failure";

const { describeFailure } = renderHook(() => useDictionaryFailure()).result
  .current;

describe(useDictionaryFailure, () => {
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
    const { result } = renderHook(() => useDictionaryFailure());

    expect(result.current).toStrictEqual({
      describeFailure: expect.any(Function) as unknown,
    });
  });
});
