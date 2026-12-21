import { describe, expect, it } from "vitest";

import { typedObjectKeys } from "./symbol-keys.utilities";

describe("symbol-keys.utilities", () => {
  it("returns the known keys of an object", () => {
    expect(typedObjectKeys({ moon: 2, sun: 1 })).toStrictEqual(["moon", "sun"]);
  });
});
