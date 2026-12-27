import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useLevelEnd } from "./use-level-end";

const { toLevelEnd } = renderHook(() => useLevelEnd()).result.current;

const LEVEL = {
  error: undefined,
  page: 1,
  path: ["color/red"],
  size: 50,
  total: 60,
};

describe(toLevelEnd, () => {
  it.each([
    ["a heading of two pages", {}, false, true],
    ["the top level", { path: [] }, false, false],
    ["an unread level", { isLoading: true, total: undefined }, false, false],
    ["an unread page of a heading", { isLoading: true, page: 2 }, false, true],
    ["a later page of a short heading", { page: 2, total: 3 }, true, true],
    ["a failed level", { error: new Error("Down.") }, true, true],
  ])("ends %s", (_name, change, hasStatus, isPaged) => {
    expect(toLevelEnd({ ...LEVEL, ...change })).toMatchObject({
      hasStatus,
      isPaged,
    });
  });
});
