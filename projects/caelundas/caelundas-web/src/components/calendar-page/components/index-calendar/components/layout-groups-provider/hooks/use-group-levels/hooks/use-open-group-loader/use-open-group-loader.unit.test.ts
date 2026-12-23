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
  rest: Omit<OpenGroupLoaderInput, "forgetFailed" | "held" | "pruneOpenGroups">,
): void {
  const held = useGroupLevelStore(tree, new Set(open), undefined);
  const { pruneOpenGroups } = usePruneOpenGroups(held);

  useOpenGroupLoader({ forgetFailed: vi.fn(), ...rest, held, pruneOpenGroups });
}

describe(useOpenGroupLoader, () => {
  const makeReaders = (
    overrides: Partial<OpenGroupLoaderInput["readers"]> = {},
  ): OpenGroupLoaderInput["readers"] => ({
    readEvents: vi.fn().mockResolvedValue(undefined),
    readLevels: vi.fn().mockResolvedValue([]),
    readOpen: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  });

  it("returns its result", () => {
    const { result } = renderHook(() =>
      useOpenGroupLoader({
        clear: vi.fn(),
        fail: vi.fn(),
        forgetFailed: vi.fn(),
        held: useGroupLevelStore(null, new Set(), undefined),
        pruneOpenGroups: vi.fn(),
        readers: makeReaders(),
      }),
    );

    expect(result.current).toStrictEqual({});
  });

  it("reads nothing for a tree with no group open, and nothing again after a rerender", () => {
    const tree = createTree("tag:body");
    const readers = makeReaders();
    const { rerender } = renderHook(() => {
      useLoader(tree, [], {
        clear: vi.fn(),
        fail: vi.fn(),
        readers,
      });
    });

    rerender();

    expect(readers.readOpen).not.toHaveBeenCalled();
  });

  it("reads nothing without a tree, whatever is open", () => {
    const readers = makeReaders();

    renderHook(() => {
      useLoader(null, ["/0:a"], {
        clear: vi.fn(),
        fail: vi.fn(),
        readers,
      });
    });

    expect(readers.readOpen).not.toHaveBeenCalled();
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
        makeReaders({ readOpen: vi.fn().mockRejectedValue(error) }),
        ["/0:tag-venus"],
      );

      await waitFor(() => {
        expect(fail).toHaveBeenCalledExactlyOnceWith(
          expect.any(String),
          error,
          {
            parents: ["/0:tag-venus"],
            read: { events: ["/0:tag-venus"], kind: "open", parents: [] },
          },
        );
      });
    });

    it("names every parent of a failed batch, with the read to repeat", async () => {
      const error = new Error("down");
      const { fail } = load(
        makeReaders({ readOpen: vi.fn().mockRejectedValue(error) }),
        ["/0:a", "/0:b"],
        BODY_SIGN,
      );

      await waitFor(() => {
        expect(fail).toHaveBeenCalledExactlyOnceWith(
          expect.any(String),
          error,
          {
            parents: expect.arrayContaining(["/0:a", "/0:b"]),
            read: { events: [], kind: "open", parents: ["/0:a", "/0:b"] },
          },
        );
      });
    });

    it("preserves both parents and leaf events when a mixed open batch fails", async () => {
      const error = new Error("mixed down");
      const { fail } = load(
        makeReaders({ readOpen: vi.fn().mockRejectedValue(error) }),
        ["/0:a", "/0:a/1:x", "/0:b/1:y"],
        BODY_SIGN,
      );

      await waitFor(() => {
        expect(fail).toHaveBeenCalledExactlyOnceWith(
          expect.any(String),
          error,
          {
            parents: ["/0:a", "/0:a/1:x", "/0:b/1:y"],
            read: {
              events: ["/0:a/1:x", "/0:b/1:y"],
              kind: "open",
              parents: ["/0:a"],
            },
          },
        );
      });
    });

    it("ends the failure of a group whose read then succeeds", async () => {
      const { clear } = load(makeReaders(), ["/0:tag-venus"]);

      await waitFor(() => {
        expect(clear).toHaveBeenCalledWith(expect.any(String), [
          "/0:tag-venus",
        ]);
      });
    });

    it("reads a group's events again once it is closed and opened after the read failed", async () => {
      const readOpen = vi
        .fn()
        .mockRejectedValueOnce(new Error("down"))
        .mockResolvedValue(undefined);
      const { rerender } = renderHook(
        ({ open }: { open: string[] }) => {
          useLoader(BODY, open, {
            clear: vi.fn(),
            fail: vi.fn(),
            readers: makeReaders({ readOpen }),
          });
        },
        { initialProps: { open: ["/0:tag-venus"] } },
      );

      await waitFor(() => {
        expect(readOpen).toHaveBeenCalledTimes(1);
      });
      rerender({ open: [] });
      rerender({ open: ["/0:tag-venus"] });

      await waitFor(() => {
        expect(readOpen).toHaveBeenCalledTimes(2);
      });
    });

    it("reads a batch of parents again once they are closed and opened after the read failed", async () => {
      const readOpen = vi
        .fn()
        .mockRejectedValueOnce(new Error("down"))
        .mockResolvedValue(undefined);
      const { rerender } = renderHook(
        ({ open }: { open: string[] }) => {
          useLoader(BODY_SIGN, open, {
            clear: vi.fn(),
            fail: vi.fn(),
            readers: makeReaders({ readOpen }),
          });
        },
        { initialProps: { open: ["/0:a"] } },
      );

      await waitFor(() => {
        expect(readOpen).toHaveBeenCalledTimes(1);
      });
      rerender({ open: [] });
      rerender({ open: ["/0:a"] });

      await waitFor(() => {
        expect(readOpen).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe("open groups read together", () => {
    it("batches all missing parents and leaf events into one readOpen call", async () => {
      const readOpen = vi.fn().mockResolvedValue(undefined);
      const tree = createTree("tag:body", "tag:sign");

      renderHook(() => {
        useLoader(tree, ["/0:a", "/0:a/1:x", "/0:b/1:y"], {
          clear: vi.fn(),
          fail: vi.fn(),
          readers: makeReaders({ readOpen }),
        });
      });

      await waitFor(() => {
        expect(readOpen).toHaveBeenCalledTimes(1);
      });

      expect(readOpen).toHaveBeenCalledWith({
        events: ["/0:a/1:x", "/0:b/1:y"],
        parents: ["/0:a"],
      });
    });
  });
});
