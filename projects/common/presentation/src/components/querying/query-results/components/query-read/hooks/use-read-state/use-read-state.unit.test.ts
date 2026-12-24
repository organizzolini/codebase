import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useReadState } from "./use-read-state";

describe(useReadState, () => {
  it("returns its result, forgetting a failure for another read", () => {
    const { rerender, result } = renderHook(
      ({ key }) => useReadState<string>(key),
      { initialProps: { key: "first" } },
    );
    const failure = { error: new Error("Down."), key: "first" };

    act(() => {
      result.current.setFailure(failure);
      result.current.setAnswer({ data: "a", key: "first", scope: "s" });
    });

    expect(result.current.failure).toBe(failure);

    rerender({ key: "second" });

    expect(result.current.failure).toBeUndefined();
    expect(result.current.answer?.data).toBe("a");
  });

  it("counts each retry, which forgets the failure", () => {
    const { result } = renderHook(() => useReadState<string>("first"));

    act(() => {
      result.current.setFailure({ error: new Error("Down."), key: "first" });
    });
    act(() => {
      result.current.retry();
    });

    expect(result.current.attempt).toBe(1);
    expect(result.current.failure).toBeUndefined();
  });
});
