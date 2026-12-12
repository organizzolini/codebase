import { describe, expect, it } from "vitest";

import { listKeys } from "./calendar-skeleton.utilities";

describe(listKeys, () => {
  it("names each item of a list by its prefix and place", () => {
    expect(listKeys("row", 3)).toStrictEqual(["row-0", "row-1", "row-2"]);
  });

  it("names nothing for an empty list", () => {
    expect(listKeys("row", 0)).toStrictEqual([]);
  });
});
