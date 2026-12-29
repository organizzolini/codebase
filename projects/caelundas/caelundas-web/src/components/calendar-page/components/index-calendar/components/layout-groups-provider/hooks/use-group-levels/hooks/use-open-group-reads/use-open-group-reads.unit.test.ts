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

  it("keeps the same failed parents while nothing it reads changes", async () => {
    expect.hasAssertions();

    readGroupBatch.mockReset();
    readGroupBatch.mockRejectedValue(new Error("The group is down"));
    const loaded = tree(GROUPED, level("", [node(A, true)]));
    const open = new Set([A]);
    const { rerender, result } = renderHook(
      () => useOpenGroupReads(loaded, open),
      { wrapper: createQueryWrapper() },
    );

    await waitFor(() => {
      expect(result.current.failed).toStrictEqual(new Set([A]));
    });

    const { failed } = result.current;
    rerender();

    expect(result.current.failed).toBe(failed);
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

  it("reads no events of a group read since, in a place its counts leave empty", async () => {
    expect.hasAssertions();

    readGroupBatch.mockReset();
    readGroupBatch.mockResolvedValue({
      events: [],
      levels: [level(A, [{ ...node(A_X, false), spanCounts: [0] }])],
    });
    const loaded = tree(
      {
        ...GROUPED,
        extras: { spans: [{ first: "2026-01-01", last: "2026-12-31" }] },
      },
      level("", [node(A, true)]),
    );
    const { rerender, result } = renderHook(
      ({ open }) => useOpenGroupReads(loaded, open),
      {
        initialProps: { open: new Set([`y2026-01-01${A}`]) },
        wrapper: createQueryWrapper(),
      },
    );

    await waitFor(() => {
      expect(result.current.reads).toHaveLength(1);
    });

    rerender({ open: new Set([`y2026-01-01${A_X}`, `y2026-01-01${A}`]) });

    expect(readGroupBatch).toHaveBeenCalledTimes(1);
  });
});
