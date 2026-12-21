import { describe, expect, it } from "vitest";

import {
  combinations,
  getIndexedEdge,
  pairKey,
} from "./skyfield-compound-aspects.utilities";

describe("skyfield-compound-aspects.utilities", () => {
  it("produces order-independent pair keys, combinations, and safe edge lookups", () => {
    expect(pairKey("venus", "mars")).toBe("mars|venus");
    expect(pairKey("mars", "venus")).toBe("mars|venus");
    expect(combinations(["a", "b", "c"], 2)).toStrictEqual([
      ["a", "b"],
      ["a", "c"],
      ["b", "c"],
    ]);
    expect(
      getIndexedEdge(new Map(), "trine", [undefined, "sun"]),
    ).toBeUndefined();
  });
});
