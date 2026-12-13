import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useTableExpansion } from "./use-table-expansion";

import type { ExpansionRequest } from "../../../../layouts/use-layout-group-expansion/use-layout-group-expansion.types";

describe(useTableExpansion, () => {
  it("asks once, with the depth of every level beneath the top, and opens the ids of the asked levels", async () => {
    const expandAll = vi
      .fn<(parent: string, depth: number) => Promise<string[]>>()
      .mockResolvedValue(["/0:a", "/0:a/1:x", "/0:a/1:x/2:q"]);
    const open = vi.fn<(ids: readonly string[]) => void>();
    const { rerender } = renderHook(
      ({ expansion }: { expansion: ExpansionRequest | null }) => {
        useTableExpansion({ expandAll, expansion, levelCount: 3, open });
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
    expect(expandAll).toHaveBeenCalledWith("", 4);
  });

  it("does not answer an Expand all made before it mounted", () => {
    const expandAll = vi
      .fn<(parent: string, depth: number) => Promise<string[]>>()
      .mockResolvedValue([]);

    renderHook(() => {
      useTableExpansion({
        expandAll,
        expansion: { levels: [0], serial: 3 },
        levelCount: 2,
        open: vi.fn(),
      });
    });

    expect(expandAll).not.toHaveBeenCalled();
  });
});
