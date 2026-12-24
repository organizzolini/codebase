import { describe, expect, it } from "vitest";

import { pathPrefixOf } from "./ownership.utilities";

describe(pathPrefixOf, () => {
  it.each([
    [".", ""],
    ["src/a", "src/a/"],
  ])("starts the paths inside %s with %o", (folder, prefix) => {
    expect(pathPrefixOf(folder)).toBe(prefix);
  });
});
