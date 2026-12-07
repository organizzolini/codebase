import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { findMeanders } from "../../../../components/gallery/meander-gallery/meanders-api.utilities";

import { usePageReader } from "./use-page-reader";

import type { MeandersPage } from "../../../../components/gallery/meander-gallery/meanders-api.types";
import type { PagingState } from "../../use-meanders.types";

vi.mock(
  "../../../../components/gallery/meander-gallery/meanders-api.utilities",
  () => ({ findMeanders: vi.fn<typeof findMeanders>() }),
);

const { readPage } = renderHook(() => usePageReader()).result.current;

const FIRST = { edges: [], totalCount: 0 } as unknown as MeandersPage;
const READ = { edges: [], totalCount: 7 } as unknown as MeandersPage;
const TARGET = { first: 1, last: 2 };

/** Reads page 2 with the API answering `answer`, collecting the updates. */
async function read(
  answer: Promise<MeandersPage>,
): Promise<((previous: PagingState) => PagingState)[]> {
  const updates: ((previous: PagingState) => PagingState)[] = [];

  vi.mocked(findMeanders).mockReturnValueOnce(answer);
  await readPage({
    fallback: { first: 1, last: 1 },
    first: FIRST,
    page: 2,
    query: { repeats: 6, size: 24 },
    setState: (update) => updates.push(update),
    showing: { current: FIRST },
    target: TARGET,
  });

  return updates;
}

/** The state after applying every update the read made to it. */
function settle(
  updates: ((previous: PagingState) => PagingState)[],
): PagingState {
  let state: PagingState = { first: FIRST, pages: {}, range: TARGET };

  for (const update of updates) {
    state = update(state);
  }

  return state;
}

describe(usePageReader, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => usePageReader());

    expect(result.current).toStrictEqual({
      readPage: expect.any(Function) as unknown,
    });
  });

  describe(readPage, () => {
    it("keeps the page it read, past the offset its number makes", async () => {
      const state = settle(await read(Promise.resolve(READ)));

      expect(state.pages[2]).toBe(READ);
      expect(findMeanders).toHaveBeenCalledWith(
        expect.objectContaining({ first: 24, offset: 24 }),
      );
    });

    it("keeps the error of a failed read, and steps back", async () => {
      const failure = new Error("down");
      const state = settle(await read(Promise.reject(failure)));

      expect(state.failure).toStrictEqual({ error: failure, range: TARGET });
      expect(state.range).toStrictEqual({ first: 1, last: 1 });
    });
  });
});
