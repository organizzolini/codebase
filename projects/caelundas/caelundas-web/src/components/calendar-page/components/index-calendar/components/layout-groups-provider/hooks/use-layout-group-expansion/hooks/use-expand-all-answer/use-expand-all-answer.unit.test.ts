import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useExpandAllAnswer } from "./use-expand-all-answer";

import type { ExpansionRequest } from "../../use-layout-group-expansion.types";

describe(useExpandAllAnswer, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useExpandAllAnswer({
        expandAll: vi
          .fn<(depth: number, signal: AbortSignal) => Promise<string[]>>()
          .mockResolvedValue([]),
        expansion: null,
        levelCount: 0,
        open: vi.fn<(ids: readonly string[]) => void>(),
      }),
    );

    expect(result.current).toStrictEqual({});
  });

  it("asks once, with the depth of every level beneath the top, and opens the ids of the asked levels", async () => {
    const expandAll = vi
      .fn<(depth: number, signal: AbortSignal) => Promise<string[]>>()
      .mockResolvedValue(["/0:a", "/0:a/1:x", "/0:a/1:x/2:q"]);
    const open = vi.fn<(ids: readonly string[]) => void>();
    const { rerender } = renderHook(
      ({ expansion }: { expansion: ExpansionRequest | null }) => {
        useExpandAllAnswer({ expandAll, expansion, levelCount: 3, open });
      },
      { initialProps: { expansion: null as ExpansionRequest | null } },
    );

    expect(expandAll).not.toHaveBeenCalled();

    rerender({ expansion: { levels: [0, 1], serial: 1 } });
    rerender({ expansion: { levels: [0, 1], serial: 1 } });

    await waitFor(() => {
      expect(open).toHaveBeenCalledWith(["/0:a", "/0:a/1:x"]);
    });

    expect(expandAll).toHaveBeenCalledTimes(1);
    expect(expandAll).toHaveBeenCalledWith(4, expect.any(AbortSignal));
  });

  it("reads nothing for a layout that reads no groups, then or once it reads them", () => {
    const expandAll = vi
      .fn<(depth: number, signal: AbortSignal) => Promise<string[]>>()
      .mockResolvedValue([]);
    const open = vi.fn<(ids: readonly string[]) => void>();
    const { rerender } = renderHook(
      (shown: { expansion: ExpansionRequest | null; levelCount: number }) => {
        useExpandAllAnswer({ expandAll, open, ...shown });
      },
      {
        initialProps: {
          expansion: null as ExpansionRequest | null,
          levelCount: 0,
        },
      },
    );

    rerender({ expansion: { levels: [0], serial: 1 }, levelCount: 0 });
    rerender({ expansion: { levels: [0], serial: 1 }, levelCount: 2 });

    expect(expandAll).not.toHaveBeenCalled();
  });

  it("does not answer an Expand all made before it mounted", () => {
    const expandAll = vi
      .fn<(depth: number, signal: AbortSignal) => Promise<string[]>>()
      .mockResolvedValue([]);

    renderHook(() => {
      useExpandAllAnswer({
        expandAll,
        expansion: { levels: [0], serial: 3 },
        levelCount: 2,
        open: vi.fn(),
      });
    });

    expect(expandAll).not.toHaveBeenCalled();
  });

  it("stops the read, and opens nothing, once every level asked is collapsed or it unmounts", async () => {
    const signals: AbortSignal[] = [];
    const expandAll = vi
      .fn<(depth: number, signal: AbortSignal) => Promise<string[]>>()
      .mockImplementation(async (_depth, signal) => {
        signals.push(signal);
        await new Promise((resolve) => {
          signal.addEventListener("abort", resolve);
        });

        return ["/0:a"];
      });
    const open = vi.fn<(ids: readonly string[]) => void>();
    const { rerender, unmount } = renderHook(
      ({ expansion }: { expansion: ExpansionRequest | null }) => {
        useExpandAllAnswer({ expandAll, expansion, levelCount: 2, open });
      },
      { initialProps: { expansion: null as ExpansionRequest | null } },
    );

    rerender({ expansion: { levels: [0, 1], serial: 1 } });
    rerender({ expansion: { levels: [], serial: 1 } });
    rerender({ expansion: { levels: [0], serial: 2 } });
    unmount();
    await Promise.resolve();

    expect(signals.map((signal) => signal.aborted)).toStrictEqual([true, true]);
    expect(open).not.toHaveBeenCalled();
  });
});
