import { describe, expect, it } from "vitest";

import { hashVector } from "./deterministic-model.utilities";

describe(hashVector, () => {
  it("gives a unit-length vector of the requested size", () => {
    const vector = hashVector("light", 64);

    expect(vector).toHaveLength(64);
    expect(Math.hypot(...vector)).toBeCloseTo(1, 10);
  });

  it("repeats for the same text and differs for another", () => {
    expect(hashVector("light", 16)).toStrictEqual(hashVector("light", 16));
    expect(hashVector("light", 16)).not.toStrictEqual(hashVector("dark", 16));
  });

  it("is not a multiple of eight wide when asked for such a size", () => {
    expect(hashVector("light", 13)).toHaveLength(13);
  });
});
