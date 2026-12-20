import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGroupLevelFailure } from "./use-group-level-failure";

import type { GroupLevelRetries } from "./use-group-level-failure.types";

const latest = { current: { key: "k", open: ["P"] } } as unknown as Parameters<
  typeof useGroupLevelFailure
>[0]["latest"];

describe(useGroupLevelFailure, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupLevelFailure({ latest }));

    expect(result.current).toStrictEqual({
      clear: expect.any(Function),
      fail: expect.any(Function),
      failure: null,
      retry: expect.any(Function),
    });
  });

  it("holds a failure with its query and parent, and ends it for that parent only", () => {
    const { result } = renderHook(() => useGroupLevelFailure({ latest }));

    act(() => {
      result.current.fail("boom", ["P"], { kind: "page" });
    });

    expect(result.current.failure).toMatchObject({
      key: "k",
      parents: ["P"],
      read: { kind: "page" },
    });

    act(() => {
      result.current.clear("k", ["Q"]);
      result.current.clear("other", ["P"]);
    });

    expect(result.current.failure).not.toBeNull();

    act(() => {
      result.current.clear("k", ["P"]);
    });

    expect(result.current.failure).toBeNull();
  });

  it("retries a failed read of the kind it was", () => {
    const reads = {
      loadMore: vi.fn<GroupLevelRetries["loadMore"]>(),
      loadMoreEvents: vi.fn<GroupLevelRetries["loadMoreEvents"]>(),
      readOpen: vi.fn<GroupLevelRetries["readOpen"]>(),
      readParents: vi.fn<GroupLevelRetries["readParents"]>(),
    };
    const { result } = renderHook(() => useGroupLevelFailure({ latest }));

    act(() => {
      result.current.fail("boom", ["P"], { kind: "events" });
    });
    act(() => {
      result.current.retry(reads);
    });

    expect(reads.loadMoreEvents).toHaveBeenCalledWith("P");
    expect(reads.loadMore).not.toHaveBeenCalled();
    expect(reads.readParents).not.toHaveBeenCalled();
  });

  it("ends a batch's failure once every parent it names has been answered, across separate answers", () => {
    const { result } = renderHook(() => useGroupLevelFailure({ latest }));

    act(() => {
      result.current.fail("boom", ["a", "b"], {
        depth: 1,
        kind: "levels",
        page: 1,
      });
      result.current.clear("k", ["a"]);
    });

    expect(result.current.failure?.parents).toStrictEqual(["b"]);

    act(() => {
      result.current.clear("k", ["b"]);
    });

    expect(result.current.failure).toBeNull();
  });
});
