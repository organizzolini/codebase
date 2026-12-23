import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../../../../../../../testing/api/query-client";
import {
  A,
  A_X,
  B,
  GROUPED,
  level,
  node,
  tree,
} from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-group-levels";

import { useOpenGroupReads } from "./use-open-group-reads";

import type * as GroupPagesApi from "../../../../group-pages-api.utilities";

vi.hoisted(() => {
  vi.resetModules();
});

const { readGroupBatch } = vi.hoisted(() => ({
  readGroupBatch: vi.fn<typeof GroupPagesApi.readGroupBatch>(),
}));

vi.mock(
  import("../../../../group-pages-api.utilities"),
  async (importOriginal) => ({
    ...(await importOriginal()),
    readGroupBatch,
  }),
);

describe(useOpenGroupReads, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useOpenGroupReads(null, new Set()), {
      wrapper: createQueryWrapper(),
    });

    expect(result.current).toStrictEqual({
      error: null,
      failed: new Set<string>(),
      reads: [],
      retry: expect.any(Function),
      want: expect.any(Function),
    });
  });

  it("reads the open groups the tree lacks, and no id a complete level lacks", async () => {
    expect.hasAssertions();

    const read = { events: [], levels: [level(A, [node(A_X, false)])] };
    readGroupBatch.mockResolvedValue(read);
    const loaded = tree(
      GROUPED,
      level("", [node(A, true), node(B, true)]),
      level(B, []),
    );
    const { result } = renderHook(
      () => useOpenGroupReads(loaded, new Set(["/0:gone", A, B])),
      { wrapper: createQueryWrapper() },
    );

    await waitFor(() => {
      expect(result.current.reads).toStrictEqual([read]);
    });

    expect(readGroupBatch).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.want(A, { isEvents: true, page: 1 });
    });

    expect(readGroupBatch).toHaveBeenCalledTimes(1);
  });
});
