import { describe, expect, it } from "vitest";

import { typedObjectKeys } from "./caelundas-cli.utilities";

describe("caelundas-cli.utilities", () => {
  it("returns the known keys of an object", () => {
    expect(typedObjectKeys({ moon: 2, sun: 1 })).toStrictEqual(["moon", "sun"]);
  });
});
