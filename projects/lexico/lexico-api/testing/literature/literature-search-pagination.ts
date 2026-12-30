import { expect } from "vitest";

import {
  type ConnectionPage,
  nodesOf,
  walkBackward,
  walkForward,
} from "./relay-connection-walk";

/** Fetches one page of a fixed search, so pages can be walked. */
export type FetchLiteratureSearchPage = (
  pagination: LiteratureSearchPageArguments,
) => Promise<LiteratureSearchPage>;

/** A page of a search's results. */
export type LiteratureSearchPage = ConnectionPage<{ readonly id: string }>;

/** The Relay page arguments a literature search accepts. */
export interface LiteratureSearchPageArguments {
  readonly after?: string;
  readonly before?: string;
  readonly first?: number;
  readonly last?: number;
}

/**
 * Asserts a search pages consistently in both directions: every result once, in order, with no extra pages. Returns the unpaginated ids.
 */
export async function expectLiteratureSearchPagination(
  fetchPage: FetchLiteratureSearchPage,
  pageSize: number,
): Promise<string[]> {
  const everything = await fetchPage({});
  const ids = idsOf([everything]);

  expect(everything.totalCount).toBe(ids.length);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.length).toBeGreaterThan(pageSize);
  expect(everything.pageInfo).toMatchObject({
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const forward = await walkForward(async (after) =>
    fetchPage({ ...(after !== null && { after }), first: pageSize }),
  );
  const backward = await walkBackward(async (before) =>
    fetchPage({ ...(before !== null && { before }), last: pageSize }),
  );
  for (const page of [...forward, ...backward]) {
    expectPageShape(page, pageSize, ids.length);
  }

  expect(idsOf(forward)).toStrictEqual(ids);
  expect(forward[0]?.pageInfo.hasPreviousPage).toBe(false);
  expect(forward.at(-1)?.pageInfo.hasNextPage).toBe(false);
  expect(idsOf(backward.toReversed())).toStrictEqual(ids);
  expect(backward[0]?.pageInfo.hasNextPage).toBe(false);
  expect(backward.at(-1)?.pageInfo.hasPreviousPage).toBe(false);

  return ids;
}

/** Checks the cursors and size every page must carry, whichever way it was walked. */
function expectPageShape(
  page: LiteratureSearchPage,
  pageSize: number,
  totalCount: number,
): void {
  expect(page.totalCount).toBe(totalCount);
  expect(page.edges.length).toBeGreaterThan(0);
  expect(page.edges.length).toBeLessThanOrEqual(pageSize);
  expect(page.pageInfo.startCursor).toBe(page.edges[0]?.cursor);
  expect(page.pageInfo.endCursor).toBe(page.edges.at(-1)?.cursor);
}

/** The ids of every node, in page order then edge order. */
function idsOf(pages: readonly LiteratureSearchPage[]): string[] {
  return nodesOf(pages).map(({ id }) => id);
}
