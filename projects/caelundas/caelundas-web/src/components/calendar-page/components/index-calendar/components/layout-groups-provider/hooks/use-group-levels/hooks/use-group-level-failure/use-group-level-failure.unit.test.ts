import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../../../../../../../testing/api/query-client";
import {
  A,
  A_X,
  B,
  B_X,
  defer,
  GROUPED,
  level,
  node,
  OTHER,
  tree,
} from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-group-levels";
import { useGroupLevels } from "../../use-group-levels";

import { useGroupLevelFailure } from "./use-group-level-failure";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type * as GroupPagesApi from "../../../../group-pages-api.utilities";
import type { GroupLevelRetries } from "./use-group-level-failure.types";

vi.hoisted(() => {
  vi.resetModules();
});

const { findGroupPages, readGroupBatch } = vi.hoisted(() => ({
  findGroupPages: vi.fn<typeof GroupPagesApi.findGroupPages>(),
  readGroupBatch: vi.fn<typeof GroupPagesApi.readGroupBatch>(),
}));

vi.mock(
  import("../../../../group-pages-api.utilities"),
  async (importOriginal) => ({
    ...(await importOriginal()),
    findGroupPages,
    readGroupBatch,
  }),
);

/**
 * Queues the answers to `readGroupBatch` requests in order.
 */
function serveBatch(...answers: GroupBatchRead[]): void {
  for (const batch of answers) {
    readGroupBatch.mockResolvedValueOnce(batch);
  }
}

const latest = { current: { key: "k", open: ["P"] } } as unknown as Parameters<
  typeof useGroupLevelFailure
>[0]["latest"];

describe(useGroupLevelFailure, () => {
  it("returns its result", () => {
    const { result } = renderHook(
      () => useGroupLevelFailure({ key: "k", latest }),
      { wrapper: createQueryWrapper() },
    );

    expect(result.current).toStrictEqual({
      clear: expect.any(Function),
      fail: expect.any(Function),
      failed: new Set<string>(),
      failure: null,
      forgetFailed: expect.any(Function),
      retry: expect.any(Function),
    });
  });

  it("holds a failure with its query and parent, and ends it for that parent only", () => {
    const { result } = renderHook(
      () => useGroupLevelFailure({ key: "k", latest }),
      { wrapper: createQueryWrapper() },
    );

    act(() => {
      result.current.fail("k", "boom", {
        parents: ["P"],
        read: { kind: "page" },
      });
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
    const { result } = renderHook(
      () => useGroupLevelFailure({ key: "k", latest }),
      { wrapper: createQueryWrapper() },
    );

    act(() => {
      result.current.fail("k", "boom", {
        parents: ["P"],
        read: { kind: "events" },
      });
    });
    act(() => {
      result.current.retry(reads);
    });

    expect(reads.loadMoreEvents).toHaveBeenCalledWith("P");
    expect(reads.loadMore).not.toHaveBeenCalled();
    expect(reads.readParents).not.toHaveBeenCalled();
  });

  it("ends a batch's failure once every parent it names has been answered, across separate answers", () => {
    const { result } = renderHook(
      () => useGroupLevelFailure({ key: "k", latest }),
      { wrapper: createQueryWrapper() },
    );

    act(() => {
      result.current.fail("k", "boom", {
        parents: ["a", "b"],
        read: {
          depth: 1,
          kind: "levels",
          page: 1,
        },
      });
      result.current.clear("k", ["a"]);
    });

    expect(result.current.failure?.parents).toStrictEqual(["b"]);

    act(() => {
      result.current.clear("k", ["b"]);
    });

    expect(result.current.failure).toBeNull();
  });

  describe("switching queries", () => {
    it("starts a query returned to with nothing failed, on its first render", () => {
      const { rerender, result } = renderHook(
        ({ key }: { key: string }) => useGroupLevelFailure({ key, latest }),
        { initialProps: { key: "A" }, wrapper: createQueryWrapper() },
      );

      act(() => {
        result.current.fail("A", "boom", {
          parents: ["P"],
          read: { kind: "page" },
        });
      });
      expect(result.current.failed).toStrictEqual(new Set(["P"]));

      rerender({ key: "B" });
      expect(result.current.failed.size).toBe(0);

      rerender({ key: "A" });

      expect(result.current.failed.size).toBe(0);
    });

    it("shows no error on a query returned to, though it failed before", () => {
      const { rerender, result } = renderHook(
        ({ key }: { key: string }) => useGroupLevelFailure({ key, latest }),
        { initialProps: { key: "A" }, wrapper: createQueryWrapper() },
      );

      act(() => {
        result.current.fail("A", "boom", {
          parents: ["P"],
          read: { kind: "page" },
        });
      });
      rerender({ key: "B" });
      rerender({ key: "A" });

      expect(result.current.failure).toBeNull();
    });

    it("names nothing for a read that failed for an earlier query", () => {
      const { rerender, result } = renderHook(
        ({ key }: { key: string }) => useGroupLevelFailure({ key, latest }),
        { initialProps: { key: "A" }, wrapper: createQueryWrapper() },
      );

      rerender({ key: "B" });
      act(() => {
        result.current.fail("A", "late", {
          parents: ["P"],
          read: { kind: "page" },
        });
      });

      expect(result.current.failed.size).toBe(0);
      expect(result.current.failure).toBeNull();
    });
  });

  describe(useGroupLevels, () => {
    beforeEach(() => {
      findGroupPages.mockReset();
      readGroupBatch.mockReset();
      readGroupBatch.mockResolvedValue({ events: [], levels: [] });
    });

    describe("failed groups", () => {
      it("names the group whose read failed, and no other", async () => {
        expect.hasAssertions();

        readGroupBatch.mockRejectedValueOnce(new Error("no api"));

        const loaded = tree(GROUPED, level("", [node(A, true), node(B, true)]));
        const { result } = renderHook(
          () => useGroupLevels(loaded, new Set([A])),
          { wrapper: createQueryWrapper() },
        );

        await waitFor(() => {
          expect(result.current.failed.has(A)).toBe(true);
        });

        expect(result.current.failed).toStrictEqual(new Set([A]));
      });

      it("forgets a failed group the moment its retry is asked, before the answer", async () => {
        expect.hasAssertions();

        const again = defer<GroupBatchRead>();

        readGroupBatch
          .mockRejectedValueOnce(new Error("no api"))
          .mockReturnValueOnce(again.promise);

        const loaded = tree(GROUPED, level("", [node(A, true)]));
        const { result } = renderHook(
          () => useGroupLevels(loaded, new Set([A])),
          { wrapper: createQueryWrapper() },
        );

        await waitFor(() => {
          expect(result.current.failed.has(A)).toBe(true);
        });

        act(() => {
          result.current.retry();
        });

        expect(result.current.failed.has(A)).toBe(false);
        expect(readGroupBatch).toHaveBeenCalledTimes(2);

        again.resolve({ events: [], levels: [level(A, [node(A_X, false)])] });
        await act(async () => {});
      });

      it("does not name a second group opened after another group's read failed", async () => {
        expect.hasAssertions();

        readGroupBatch.mockRejectedValueOnce(new Error("no api"));
        serveBatch({ events: [], levels: [level(B, [node(B_X, false)])] });

        const loaded = tree(GROUPED, level("", [node(A, true), node(B, true)]));
        const { rerender, result } = renderHook(
          ({ open }) => useGroupLevels(loaded, open),
          {
            initialProps: { open: new Set([A]) },
            wrapper: createQueryWrapper(),
          },
        );

        await waitFor(() => {
          expect(result.current.failed.has(A)).toBe(true);
        });

        rerender({ open: new Set([B]) });

        await waitFor(() => {
          expect(result.current.groups?.[1]?.children).toHaveLength(1);
        });

        expect(result.current.failed.has(B)).toBe(false);
        expect(result.current.failed.has(A)).toBe(true);
      });

      it("starts with nothing failed on a query returned to, even with its failed group closed", async () => {
        expect.hasAssertions();

        readGroupBatch.mockRejectedValueOnce(new Error("no api"));
        serveBatch({
          events: [],
          levels: [level(A, [node("/0:a/1:x", false)])],
        });

        const loaded = tree(GROUPED, level("", [node(A, true)]));
        const other = tree(OTHER, level("", [node(B, true)]));
        const { rerender, result } = renderHook(
          ({ loaded: current, open }) => useGroupLevels(current, open),
          {
            initialProps: { loaded, open: new Set([A]) },
            wrapper: createQueryWrapper(),
          },
        );

        await waitFor(() => {
          expect(result.current.failed.has(A)).toBe(true);
        });

        rerender({ loaded: other, open: new Set() });
        rerender({ loaded, open: new Set() });

        expect(result.current.failed.size).toBe(0);
        expect(result.current.error).toBeNull();
        expect(readGroupBatch).toHaveBeenCalledTimes(1);

        rerender({ loaded, open: new Set([A]) });

        await waitFor(() => {
          expect(result.current.groups?.[0]?.children).toHaveLength(1);
        });

        expect(result.current.failed.size).toBe(0);
      });

      it("does not name a group for a failure that arrives after a later query", async () => {
        expect.hasAssertions();

        const late = defer<GroupBatchRead>();

        readGroupBatch.mockReturnValueOnce(late.promise);

        const loaded = tree(GROUPED, level("", [node(A, true)]));
        const other = tree(OTHER, level("", [node(B, true)]));
        const { rerender, result } = renderHook(
          ({ loaded: current, open }) => useGroupLevels(current, open),
          {
            initialProps: { loaded, open: new Set([A]) },
            wrapper: createQueryWrapper(),
          },
        );

        rerender({ loaded: other, open: new Set() });

        late.reject(new Error("late"));
        await act(async () => {});

        expect(result.current.failed.has(A)).toBe(false);
        expect(result.current.error).toBeNull();
      });
    });
  });
});
