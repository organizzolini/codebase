import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useGroupLevelStore } from "../use-group-level-store/use-group-level-store";

import { useOpenGroupLoader } from "./use-open-group-loader";

describe(useOpenGroupLoader, () => {
  it("reads the top level once, and again for nothing after a rerender", () => {
    const readLevels = vi.fn().mockResolvedValue([]);
    const readEvents = vi.fn().mockResolvedValue(undefined);
    const { rerender } = renderHook(() => {
      const held = useGroupLevelStore(
        { days: ["2026-03-01", "2026-03-31"] },
        new Set(),
        undefined,
      );

      useOpenGroupLoader({
        clear: vi.fn(),
        fail: vi.fn(),
        held,
        readers: { readEvents, readLevels },
      });
    });

    rerender();

    expect(readLevels).toHaveBeenCalledExactlyOnceWith({
      depth: 1,
      page: 1,
      parents: [],
    });
    expect(readEvents).not.toHaveBeenCalled();
  });

  describe("a failed read", () => {
    const QUERY = {
      days: ["2026-03-01", "2026-03-31"] as [string, string],
      grouping: { levels: [{ field: "tag:body" }] },
    };

    function load(
      readers: Parameters<typeof useOpenGroupLoader>[0]["readers"],
      open: string[],
      query: typeof QUERY & { page?: number } = QUERY,
    ): { clear: ReturnType<typeof vi.fn>; fail: ReturnType<typeof vi.fn> } {
      const clear = vi.fn();
      const fail = vi.fn();

      renderHook(() => {
        const held = useGroupLevelStore(query, new Set(open), undefined);

        useOpenGroupLoader({ clear, fail, held, readers });
      });

      return { clear, fail };
    }

    it("names the top level and its read, so a retry reads it again", async () => {
      const error = new Error("down");
      const { fail } = load(
        {
          readEvents: vi.fn().mockResolvedValue(undefined),
          readLevels: vi.fn().mockRejectedValue(error),
        },
        [],
      );

      await waitFor(() => {
        expect(fail).toHaveBeenCalledExactlyOnceWith(error, [""], {
          depth: 1,
          kind: "levels",
          page: 1,
        });
      });
    });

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
      const readLevels = vi
        .fn()
        .mockResolvedValueOnce([])
        .mockRejectedValueOnce(error);
      const { fail } = load(
        { readEvents: vi.fn().mockResolvedValue(undefined), readLevels },
        ["/0:a", "/0:b"],
        {
          ...QUERY,
          grouping: { levels: [{ field: "tag:body" }, { field: "tag:sign" }] },
        },
      );

      await waitFor(() => {
        expect(fail).toHaveBeenCalledExactlyOnceWith(
          error,
          expect.arrayContaining(["/0:a", "/0:b"]),
          { depth: 1, kind: "levels", page: 1 },
        );
      });
    });

    it("names the page the link asks of a failed top level", async () => {
      const error = new Error("down");
      const { fail } = load(
        {
          readEvents: vi.fn().mockResolvedValue(undefined),
          readLevels: vi.fn().mockRejectedValue(error),
        },
        [],
        { ...QUERY, page: 3 },
      );

      await waitFor(() => {
        expect(fail).toHaveBeenCalledExactlyOnceWith(error, [""], {
          depth: 1,
          kind: "levels",
          page: 3,
        });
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
  });
});
