import { describe, expect, it } from "vitest";

import { listKeys } from "./calendar-skeleton.utilities";

describe("calendar-skeleton utilities", () => {
  describe(listKeys, () => {
    it("names the items of a list, each key its prefix and index", () => {
      expect(listKeys("row", 3)).toStrictEqual(["row-0", "row-1", "row-2"]);
    });
  });
});
