import { describe, expect, it } from "vitest";

import { toAttributeOptions } from "./use-attribute-options.utilities";

describe(toAttributeOptions, () => {
  it("keeps each asked attribute's options or failure, by its slug", () => {
    const options = [{ name: "Red", slug: "red" }];
    const error = new Error("Down.");

    expect(
      toAttributeOptions(
        ["color", "shape", "size"],
        [
          { data: options, error: null },
          { data: undefined, error },
          { data: undefined, error: null },
        ],
      ),
    ).toStrictEqual({ failures: { shape: error }, loaded: { color: options } });
  });
});
