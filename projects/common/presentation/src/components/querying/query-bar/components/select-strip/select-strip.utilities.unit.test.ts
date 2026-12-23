import { describe, expect, it } from "vitest";

import { toReordered, toSelectItems } from "./select-strip.utilities";

describe("select-strip.utilities", () => {
  describe(toReordered, () => {
    it("puts the moved picks where they were, the others staying", () => {
      expect(toReordered(["a", "x", "b", "c"], ["c", "a", "b"])).toStrictEqual([
        "c",
        "x",
        "a",
        "b",
      ]);
    });
  });

  describe(toSelectItems, () => {
    it("gives no ellipsis to a branch of leaves", () => {
      const leaf = { name: "Leaf", slug: "leaf" };
      const [flat, deep] = toSelectItems([
        { children: [leaf], name: "Flat", slug: "flat" },
        {
          children: [{ children: [leaf], name: "Flat", slug: "inner" }],
          name: "Deep",
          slug: "deep",
        },
      ]);

      expect([flat?.plain, deep?.plain]).toStrictEqual([true, undefined]);
    });
  });
});
