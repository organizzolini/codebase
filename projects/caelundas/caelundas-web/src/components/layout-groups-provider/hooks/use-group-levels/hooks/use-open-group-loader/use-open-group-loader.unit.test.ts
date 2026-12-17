import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { startKept } from "../../use-group-levels.utilities";
import { useGroupLevelStore } from "../use-group-level-store/use-group-level-store";
import { usePruneOpenGroups } from "../use-prune-open-groups/use-prune-open-groups";

import { useOpenGroupLoader } from "./use-open-group-loader";

import type {
  GroupLevelsQuery,
  GroupTree,
} from "../use-group-level-store/calendar-group-tree.types";
import type { OpenGroupLoaderInput } from "./use-open-group-loader.types";

/**
 * The tree a load read for the fields grouped by, with its levels still to be read for any open group.
 */
function createTree(...fields: string[]): GroupTree {
  const query: GroupLevelsQuery = {
    days: ["2026-03-01", "2026-03-31"],
    grouping: { levels: fields.map((field) => ({ field })) },
  };

  return { query, store: startKept(null, 0).store };
}

/**
 * Loads for a tree, prune included, as the hook that holds them does.
 */
function useLoader(
  tree: GroupTree | null,
  open: readonly string[],
  rest: Omit<OpenGroupLoaderInput, "held" | "pruneOpenGroups">,
): void {
  const held = useGroupLevelStore(tree, new Set(open), undefined);
  const { pruneOpenGroups } = usePruneOpenGroups(held);

  useOpenGroupLoader({ ...rest, held, pruneOpenGroups });
}

describe(useOpenGroupLoader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useOpenGroupLoader({
        clear: vi.fn(),
        fail: vi.fn(),
        held: useGroupLevelStore(null, new Set(), undefined),
        pruneOpenGroups: vi.fn(),
        readers: {
          readEvents: vi.fn().mockResolvedValue(undefined),
          readLevels: vi.fn().mockResolvedValue([]),
        },
      }),
    );

    expect(result.current).toStrictEqual({});
  });

  it("reads nothing for a tree with no group open, and nothing again after a rerender", () => {
    const tree = createTree("tag:body");
    const readLevels = vi.fn().mockResolvedValue([]);
    const readEvents = vi.fn().mockResolvedValue(undefined);
    const { rerender } = renderHook(() => {
      useLoader(tree, [], {
        clear: vi.fn(),
        fail: vi.fn(),
        readers: { readEvents, readLevels },
      });
    });

    rerender();

    expect(readLevels).not.toHaveBeenCalled();
    expect(readEvents).not.toHaveBeenCalled();
  });

  it("reads nothing without a tree, whatever is open", () => {
    const readLevels = vi.fn().mockResolvedValue([]);
    const readEvents = vi.fn().mockResolvedValue(undefined);

    renderHook(() => {
      useLoader(null, ["/0:a"], {
        clear: vi.fn(),
        fail: vi.fn(),
        readers: { readEvents, readLevels },
      });
    });

    expect(readLevels).not.toHaveBeenCalled();
    expect(readEvents).not.toHaveBeenCalled();
  });

  describe("a failed read", () => {
    const BODY = createTree("tag:body");
    const BODY_SIGN = createTree("tag:body", "tag:sign");

    function load(
      readers: Parameters<typeof useOpenGroupLoader>[0]["readers"],
      open: string[],
      tree: GroupTree = BODY,
    ): { clear: ReturnType<typeof vi.fn>; fail: ReturnType<typeof vi.fn> } {
      const clear = vi.fn();
      const fail = vi.fn();

      renderHook(() => {
        useLoader(tree, open, { clear, fail, readers });
      });

      return { clear, fail };
    }

    it("names the open group whose events it could not read", async () => {
      const error = new Error("down");
      const { fail } = load(
        {
          readEvents: vi.fn().mockRejectedValue(error),
          readLevels: vi.fn().mockResolvedValue([]),
        },
        ["/0:tag-venus"],
      );

      await waitFor(() => {
        expect(fail).toHaveBeenCalledExactlyOnceWith(error, ["/0:tag-venus"], {
          kind: "events",
        });
      });
    });

    it("names every parent of a failed batch, with the read to repeat", async () => {
      const error = new Error("down");
      const readLevels = vi.fn().mockRejectedValue(error);
      const { fail } = load(
        { readEvents: vi.fn().mockResolvedValue(undefined), readLevels },
        ["/0:a", "/0:b"],
        BODY_SIGN,
      );

      await waitFor(() => {
        expect(fail).toHaveBeenCalledExactlyOnceWith(
          error,
          expect.arrayContaining(["/0:a", "/0:b"]),
          { depth: 1, kind: "levels", page: 1 },
        );
      });
    });

    it("ends the failure of a group whose read then succeeds", async () => {
      const { clear } = load(
        {
          readEvents: vi.fn().mockResolvedValue(undefined),
          readLevels: vi.fn().mockResolvedValue([]),
        },
        ["/0:tag-venus"],
      );

      await waitFor(() => {
        expect(clear).toHaveBeenCalledWith(expect.any(String), [
          "/0:tag-venus",
        ]);
      });
    });

    it("reads a group's events again once it is closed and opened after the read failed", async () => {
      const readEvents = vi
        .fn()
        .mockRejectedValueOnce(new Error("down"))
        .mockResolvedValue(undefined);
      const { rerender } = renderHook(
        ({ open }: { open: string[] }) => {
          useLoader(BODY, open, {
            clear: vi.fn(),
            fail: vi.fn(),
            readers: { readEvents, readLevels: vi.fn().mockResolvedValue([]) },
          });
        },
        { initialProps: { open: ["/0:tag-venus"] } },
      );

      await waitFor(() => {
        expect(readEvents).toHaveBeenCalledTimes(1);
      });
      rerender({ open: [] });
      rerender({ open: ["/0:tag-venus"] });

      await waitFor(() => {
        expect(readEvents).toHaveBeenCalledTimes(2);
      });
    });

    it("reads a batch of parents again once they are closed and opened after the read failed", async () => {
      const readLevels = vi
        .fn()
        .mockRejectedValueOnce(new Error("down"))
        .mockResolvedValue([]);
      const { rerender } = renderHook(
        ({ open }: { open: string[] }) => {
          useLoader(BODY_SIGN, open, {
            clear: vi.fn(),
            fail: vi.fn(),
            readers: {
              readEvents: vi.fn().mockResolvedValue(undefined),
              readLevels,
            },
          });
        },
        { initialProps: { open: ["/0:a"] } },
      );

      await waitFor(() => {
        expect(readLevels).toHaveBeenCalledTimes(1);
      });
      rerender({ open: [] });
      rerender({ open: ["/0:a"] });

      await waitFor(() => {
        expect(readLevels).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe("the open leaves", () => {
    it("reads at most six groups' events at once, and the rest as those answer", async () => {
      const ids = Array.from({ length: 10 }, (_, n) => `/0:g${String(n)}`);
      const reads = { active: 0, answers: [] as (() => void)[], most: 0 };
      const readEvents = vi.fn().mockImplementation(async () => {
        reads.active += 1;
        reads.most = Math.max(reads.most, reads.active);
        await new Promise<void>((resolve) => {
          reads.answers.push(resolve);
        });
        reads.active -= 1;
      });
      const answerOne = async (): Promise<void> => {
        reads.answers.shift()?.();
        await waitFor(() => {
          expect(reads.active).toBeLessThanOrEqual(6);
        });
      };

      const tree = createTree("tag:body");

      renderHook(() => {
        useLoader(tree, ids, {
          clear: vi.fn(),
          fail: vi.fn(),
          readers: { readEvents, readLevels: vi.fn().mockResolvedValue([]) },
        });
      });

      await waitFor(() => {
        expect(readEvents).toHaveBeenCalledTimes(6);
      });

      while (readEvents.mock.calls.length < ids.length) {
        await answerOne();
      }

      expect(reads.most).toBe(6);
      expect(readEvents.mock.calls.map(([id]) => id)).toStrictEqual(ids);
    });
  });
});
