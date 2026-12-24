import { describe, expect, it } from "vitest";

import {
  createTagParent,
  isOfferedRow,
  toTaggedIds,
} from "./use-filter-cascader.utilities";

describe("the filter cascader's rows", () => {
  describe(createTagParent, () => {
    it("puts the tag roots under a Tag row", () => {
      const roots = [{ label: "Body", value: "body" }];

      expect(createTagParent(roots)).toMatchObject({
        children: roots,
        label: "Tag",
        value: "tags",
      });
    });
  });

  describe(isOfferedRow, () => {
    it("takes a row for a pick unless it is a folder", () => {
      expect(isOfferedRow({ label: "A", value: "a" })).toBe(true);
      expect(
        isOfferedRow({ data: { folder: true }, label: "A", value: "a" }),
      ).toBe(false);
    });
  });

  describe(toTaggedIds, () => {
    const both = ["venus@@planet_venus", "venus@@benefic_venus"];

    it("ticks a shared tag everywhere when one of its rows is ticked", () => {
      expect(toTaggedIds([both[0] ?? ""], [])).toStrictEqual(["venus"]);
    });

    it("clears it everywhere when one of its rows is cleared", () => {
      expect(toTaggedIds([both[1] ?? ""], both)).toStrictEqual([]);
    });

    it("keeps the other ticked tags", () => {
      expect(toTaggedIds(["sun", ...both], [...both])).toStrictEqual([
        "sun",
        "venus",
      ]);
      expect(toTaggedIds([], ["sun"])).toStrictEqual([]);
    });
  });
});
