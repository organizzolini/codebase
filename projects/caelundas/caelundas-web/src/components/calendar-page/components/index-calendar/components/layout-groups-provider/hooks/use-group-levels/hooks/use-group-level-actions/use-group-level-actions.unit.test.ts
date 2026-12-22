import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { startKept } from "../../use-group-levels.utilities";
import { useGroupLevelStore } from "../use-group-level-store/use-group-level-store";

import { useGroupLevelActions } from "./use-group-level-actions";

import type { GroupLevelReaders } from "../../use-group-levels.types";
import type { GroupTree } from "../use-group-level-store/calendar-group-tree.types";
import type { UseGroupLevelActionsResult } from "./use-group-level-actions.types";
import type { RenderHookResult } from "@testing-library/react";

function createTree(): GroupTree {
  return {
    query: {
      days: ["2026-03-01", "2026-03-31"],
    },
    store: startKept(null, 0).store,
  };
}

describe(useGroupLevelActions, () => {
  it("returns its result", () => {
    const tree = createTree();
    const { result } = renderHook(() =>
      useGroupLevelActions(useGroupLevelStore(tree, new Set(), undefined), {
        readEvents: vi.fn(),
        readLevels: vi.fn(),
        readOpen: vi.fn(),
      }),
    );

    expect(result.current).toStrictEqual({
      clear: expect.any(Function),
      error: null,
      expandAll: expect.any(Function),
      fail: expect.any(Function),
      failed: new Set<string>(),
      forgetFailed: expect.any(Function),
      loadMore: expect.any(Function),
      loadMoreEvents: expect.any(Function),
      retry: expect.any(Function),
    });
  });

  describe("clearing a failure", () => {
    const setup = (
      readLevels: GroupLevelReaders["readLevels"],
    ): RenderHookResult<UseGroupLevelActionsResult, { tree: GroupTree }> =>
      renderHook(
        ({ tree }: { tree: GroupTree }) =>
          useGroupLevelActions(useGroupLevelStore(tree, new Set(), undefined), {
            readEvents: vi.fn(),
            readLevels,
            readOpen: vi.fn(),
          }),
        { initialProps: { tree: createTree() } },
      );

    it("keeps another parent's failure when a read of one parent answers", async () => {
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockRejectedValueOnce(new Error("a failed"))
        .mockResolvedValueOnce([]);
      const { result } = setup(readLevels);

      await act(async () => {
        await result.current.expandAll("a", 1);
      });
      await act(async () => {
        await result.current.expandAll("b", 1);
      });

      expect(result.current.error?.message).toBe("a failed");
    });

    it("clears the failure of the same parent when its read answers", async () => {
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockRejectedValueOnce(new Error("a failed"))
        .mockResolvedValueOnce([]);
      const { result } = setup(readLevels);

      await act(async () => {
        await result.current.expandAll("a", 1);
      });
      await act(async () => {
        await result.current.expandAll("a", 1);
      });

      expect(result.current.error).toBeNull();
    });

    it("keeps a current failure when a read of an earlier tree answers late", async () => {
      let answer: (pages: never[]) => void = () => undefined;
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockReturnValueOnce(
          new Promise<never[]>((resolve) => {
            answer = resolve;
          }),
        )
        .mockRejectedValueOnce(new Error("now failed"));
      const { rerender, result } = setup(readLevels);
      let stale: Promise<string[]> = Promise.resolve([]);

      act(() => {
        stale = result.current.expandAll("a", 1);
      });
      rerender({ tree: createTree() });
      await act(async () => {
        await result.current.expandAll("a", 1);
      });
      await act(async () => {
        answer([]);
        await stale;
      });

      expect(result.current.error?.message).toBe("now failed");
    });
  });

  describe("retrying a failure", () => {
    const held = {
      key: "k",
      latest: {
        current: {
          key: "k",
          store: {
            events: new Map([["P", { page: { count: 3, page: 1 } }]]),
            levels: new Map([["P", { page: { count: 3, page: 1 } }]]),
          },
        },
      },
    } as unknown as Parameters<typeof useGroupLevelActions>[0];

    // The open ids are what the latest render held: "P" unless a test names others.
    const setup = (
      readers: Partial<Pick<GroupLevelReaders, "readOpen">> &
        Pick<GroupLevelReaders, "readEvents" | "readLevels">,
      holder: Parameters<typeof useGroupLevelActions>[0] = held,
      open: string[] = ["P"],
    ): RenderHookResult<UseGroupLevelActionsResult, unknown> => {
      holder.latest.current.open = open;

      return renderHook(() =>
        useGroupLevelActions(holder, {
          readOpen: vi.fn(),
          ...readers,
        }),
      );
    };

    it("reads the next page of a level again, and clears the failure it left", async () => {
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockRejectedValueOnce(new Error("page failed"))
        .mockResolvedValueOnce([]);
      const { result } = setup({ readEvents: vi.fn(), readLevels });

      await act(async () => {
        await result.current.loadMore("P");
      });

      expect(result.current.error?.message).toBe("page failed");

      let retried: string[] = [];

      await act(async () => {
        retried = result.current.retry();
        await Promise.resolve();
      });

      expect(retried).toStrictEqual(["P"]);
      expect(readLevels.mock.calls).toStrictEqual([
        [{ depth: 1, page: 2, parents: ["P"] }],
        [{ depth: 1, page: 2, parents: ["P"] }],
      ]);
      expect(result.current.error).toBeNull();
    });

    it("reads the next page of a group's events again", async () => {
      const readEvents = vi
        .fn<GroupLevelReaders["readEvents"]>()
        .mockRejectedValueOnce(new Error("events failed"))
        .mockResolvedValueOnce();
      const { result } = setup({ readEvents, readLevels: vi.fn() });

      await act(async () => {
        await result.current.loadMoreEvents("P");
      });
      await act(async () => {
        result.current.retry();
        await Promise.resolve();
      });

      expect(readEvents.mock.calls).toStrictEqual([
        ["P", 2],
        ["P", 2],
      ]);
      expect(result.current.error).toBeNull();
    });

    it("reads the first page again of a group whose events never loaded", async () => {
      const readEvents = vi
        .fn<GroupLevelReaders["readEvents"]>()
        .mockRejectedValueOnce(new Error("events failed"))
        .mockResolvedValueOnce();
      const unread = {
        ...held,
        latest: {
          current: {
            key: "k",
            store: { events: new Map(), levels: new Map() },
          },
        },
      } as unknown as Parameters<typeof useGroupLevelActions>[0];
      const { result } = setup({ readEvents, readLevels: vi.fn() }, unread);

      await act(async () => {
        await result.current.loadMoreEvents("P");
      });

      expect(readEvents.mock.calls).toStrictEqual([["P", 1]]);
    });

    it("reads the levels of a failed expansion again to the depth it asked", async () => {
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockRejectedValueOnce(new Error("levels failed"))
        .mockResolvedValueOnce([]);
      const { result } = setup({ readEvents: vi.fn(), readLevels });

      await act(async () => {
        await result.current.expandAll("P", 2);
      });
      await act(async () => {
        result.current.retry();
        await Promise.resolve();
      });

      expect(readLevels.mock.calls[1]).toStrictEqual([
        { depth: 2, page: 1, parents: ["P"] },
      ]);
      expect(result.current.error).toBeNull();
    });

    it("drops the failure of a group since closed, with no read", async () => {
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockRejectedValueOnce(new Error("levels failed"));
      const { result } = setup({ readEvents: vi.fn(), readLevels }, held, []);

      await act(async () => {
        await result.current.expandAll("P", 1);
      });

      let retried: string[] = ["unset"];

      act(() => {
        retried = result.current.retry();
      });

      expect(retried).toStrictEqual([]);
      expect(readLevels).toHaveBeenCalledTimes(1);
      expect(result.current.error).toBeNull();
    });

    it("clears the failure of a level when a later read of its next page answers", async () => {
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockRejectedValueOnce(new Error("page failed"))
        .mockResolvedValueOnce([]);
      const { result } = setup({ readEvents: vi.fn(), readLevels });

      await act(async () => {
        await result.current.loadMore("P");
      });
      await act(async () => {
        await result.current.loadMore("P");
      });

      expect(result.current.error).toBeNull();
    });

    it("reads a failed batch again for every parent in one request, and clears it", async () => {
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockResolvedValueOnce([]);
      const { result } = setup({ readEvents: vi.fn(), readLevels }, held, [
        "a",
        "b",
      ]);

      act(() => {
        result.current.fail("k", new Error("batch failed"), {
          parents: ["a", "b"],
          read: {
            depth: 1,
            kind: "levels",
            page: 1,
          },
        });
      });

      let retried: string[] = [];

      await act(async () => {
        retried = result.current.retry();
        await Promise.resolve();
      });

      expect(retried).toStrictEqual(["a", "b"]);
      expect(readLevels.mock.calls).toStrictEqual([
        [{ depth: 1, page: 1, parents: ["a", "b"] }],
      ]);
      expect(result.current.error).toBeNull();
    });

    it("reads a failed top level again at the page it asked", async () => {
      const readLevels = vi
        .fn<GroupLevelReaders["readLevels"]>()
        .mockResolvedValueOnce([]);
      const { result } = setup({ readEvents: vi.fn(), readLevels });

      act(() => {
        result.current.fail("k", new Error("top failed"), {
          parents: [""],
          read: {
            depth: 1,
            kind: "levels",
            page: 3,
          },
        });
      });
      await act(async () => {
        result.current.retry();
        await Promise.resolve();
      });

      expect(readLevels.mock.calls).toStrictEqual([
        [{ depth: 1, page: 3, parents: [] }],
      ]);
      expect(result.current.error).toBeNull();
    });

    it("retries a failed mixed open batch via readOpen with both parents and leaf events, and keeps the failure if retry rejects", async () => {
      const readOpen = vi
        .fn<GroupLevelReaders["readOpen"]>()
        .mockRejectedValueOnce(new Error("still down"))
        .mockResolvedValueOnce();
      const { result } = setup(
        { readEvents: vi.fn(), readLevels: vi.fn(), readOpen },
        held,
        ["/0:a", "/0:b/1:x", "/0:b/1:y"],
      );

      act(() => {
        result.current.fail("k", new Error("open batch failed"), {
          parents: ["/0:a", "/0:b/1:x", "/0:b/1:y"],
          read: {
            events: ["/0:b/1:x", "/0:b/1:y"],
            kind: "open",
            parents: ["/0:a"],
          },
        });
      });

      let retried: string[] = [];

      await act(async () => {
        retried = result.current.retry();
        await Promise.resolve();
      });

      expect(retried).toStrictEqual(["/0:a", "/0:b/1:x", "/0:b/1:y"]);
      expect(readOpen.mock.calls).toStrictEqual([
        [{ events: ["/0:b/1:x", "/0:b/1:y"], parents: ["/0:a"] }],
      ]);
      expect(result.current.error?.message).toBe("still down");

      await act(async () => {
        result.current.retry();
        await Promise.resolve();
      });

      expect(readOpen).toHaveBeenCalledTimes(2);
      expect(result.current.error).toBeNull();
    });

    it("has nothing to retry without a failure", () => {
      const { result } = setup({ readEvents: vi.fn(), readLevels: vi.fn() });

      expect(result.current.retry()).toStrictEqual([]);
    });
  });

  describe("forgetting a failure when its group is asked again", () => {
    const held = {
      key: "k",
      latest: {
        current: {
          key: "k",
          open: ["P"],
          store: {
            events: new Map([["P", { page: { count: 3, page: 1 } }]]),
            levels: new Map([["P", { page: { count: 3, page: 1 } }]]),
          },
        },
      },
    } as unknown as Parameters<typeof useGroupLevelActions>[0];

    const setupPending = (
      readers: Partial<GroupLevelReaders>,
    ): RenderHookResult<UseGroupLevelActionsResult, unknown> =>
      renderHook(() =>
        useGroupLevelActions(held, {
          readEvents: vi.fn(async () => new Promise<void>(() => {})),
          readLevels: vi.fn(async () => new Promise<never[]>(() => {})),
          readOpen: vi.fn(),
          ...readers,
        }),
      );

    it("expand all leaves the failed set while its read is in flight", () => {
      const { result } = setupPending({});

      act(() => {
        result.current.fail("k", "boom", {
          parents: ["P"],
          read: { kind: "page" },
        });
      });
      expect(result.current.failed).toStrictEqual(new Set(["P"]));

      act(() => {
        void result.current.expandAll("P", 1);
      });

      expect(result.current.failed.size).toBe(0);
    });

    it("load more leaves the failed set while its read is in flight", () => {
      const { result } = setupPending({});

      act(() => {
        result.current.fail("k", "boom", {
          parents: ["P"],
          read: { kind: "page" },
        });
      });

      act(() => {
        void result.current.loadMore("P");
      });

      expect(result.current.failed.size).toBe(0);
    });

    it("load more events leaves the failed set while its read is in flight", () => {
      const { result } = setupPending({});

      act(() => {
        result.current.fail("k", "boom", {
          parents: ["P"],
          read: { kind: "events" },
        });
      });

      act(() => {
        void result.current.loadMoreEvents("P");
      });

      expect(result.current.failed.size).toBe(0);
    });
  });
});
