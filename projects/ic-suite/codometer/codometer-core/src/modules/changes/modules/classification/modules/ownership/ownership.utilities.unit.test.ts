import { describe, expect, it } from "vitest";

import { prefixOf } from "./ownership.utilities";

describe(prefixOf, () => {
  it.each([
    [".", ""],
    ["src/a", "src/a/"],
  ])("starts the paths inside %s with %o", (folder, prefix) => {
    expect(prefixOf(folder)).toBe(prefix);
  });
});
