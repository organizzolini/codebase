import { describe, expect, it } from "vitest";

import { matchesAny } from "./items.utilities";

describe(matchesAny, () => {
  it.each([
    ["one of them does", ["*.md", "src/*.ts"], true],
    ["none does", ["*.md"], false],
    ["there are none", [], false],
  ])("says whether a path matches any glob when %s", (_, globs, expected) => {
    expect(matchesAny(globs, "src/a.ts")).toBe(expected);
  });
});
