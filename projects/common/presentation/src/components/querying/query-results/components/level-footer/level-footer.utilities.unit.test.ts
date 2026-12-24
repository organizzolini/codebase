import { describe, expect, it } from "vitest";

import { toLevelEnd } from "./level-footer.utilities";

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
    ["an unread level", { total: undefined }, true, false],
    ["a later page of a short heading", { page: 2, total: 3 }, true, true],
    ["a failed level", { error: new Error("Down.") }, true, true],
  ])("ends %s", (_name, change, hasStatus, isPaged) => {
    expect(toLevelEnd({ ...LEVEL, ...change })).toMatchObject({
      hasStatus,
      isPaged,
    });
  });
});
