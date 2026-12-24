import { describe, expect, it } from "vitest";

import { reduceAttributeOptions } from "./use-attribute-options.utilities";

const FAILED = { failures: { color: new Error("Down.") }, loaded: {} };

describe(reduceAttributeOptions, () => {
  it("forgets an attribute's failure as it is asked again", () => {
    expect(
      reduceAttributeOptions(FAILED, { attribute: "color" }),
    ).toStrictEqual({
      failures: {},
      loaded: {},
    });
  });

  it("keeps the options an attribute gave", () => {
    const options = [{ name: "Red", slug: "red" }];

    expect(
      reduceAttributeOptions(FAILED, { attribute: "color", options }),
    ).toStrictEqual({ failures: {}, loaded: { color: options } });
  });

  it("keeps what an attribute's read threw, as an error", () => {
    expect(
      reduceAttributeOptions(FAILED, { attribute: "shape", thrown: "Gone." })
        .failures,
    ).toStrictEqual({
      color: FAILED.failures.color,
      shape: new Error("Gone."),
    });
  });
});
