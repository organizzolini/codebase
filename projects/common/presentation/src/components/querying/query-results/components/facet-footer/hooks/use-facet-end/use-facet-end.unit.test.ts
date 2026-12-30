import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFacetEnd } from "./use-facet-end";

const { toFacetEnd } = renderHook(() => useFacetEnd()).result.current;

const FACET = {
  error: undefined,
  page: 1,
  path: ["color/red"],
  size: 50,
  total: 60,
};

describe(toFacetEnd, () => {
  it.each([
    ["a heading of two pages", {}, false, true],
    ["the top facet", { path: [] }, false, false],
    ["an unread facet", { isLoading: true, total: undefined }, false, false],
    ["an unread page of a heading", { isLoading: true, page: 2 }, false, true],
    ["a later page of a short heading", { page: 2, total: 3 }, true, true],
    ["a failed facet", { error: new Error("Down.") }, true, true],
  ])("ends %s", (_name, change, hasStatus, isPaged) => {
    expect(toFacetEnd({ ...FACET, ...change })).toMatchObject({
      hasStatus,
      isPaged,
    });
  });
});
