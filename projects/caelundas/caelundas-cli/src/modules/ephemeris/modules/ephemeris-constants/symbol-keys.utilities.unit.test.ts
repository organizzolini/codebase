import { describe, expect, it } from "vitest";

import { typedObjectKeys, typedRecord } from "./symbol-keys.utilities";

describe("symbol-keys.utilities", () => {
  it("returns the known keys of an object", () => {
    expect(typedObjectKeys({ moon: 2, sun: 1 })).toStrictEqual(["moon", "sun"]);
  });

  it("builds a record from entries", () => {
    expect(
      typedRecord([
        ["moon", 2],
        ["sun", 1],
      ] as const),
    ).toStrictEqual({ moon: 2, sun: 1 });
  });
});
