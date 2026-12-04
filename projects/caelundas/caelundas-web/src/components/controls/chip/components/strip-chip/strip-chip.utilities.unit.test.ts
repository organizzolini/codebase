import { describe, expect, it } from "vitest";

import { describeDirection } from "./strip-chip.utilities";

describe(describeDirection, () => {
  it("names nothing for a chip with no direction", () => {
    expect(describeDirection("Name", undefined)).toBeUndefined();
  });

  it("names a direction, its button label and where Reverse turns", () => {
    expect(describeDirection("Name", "asc")).toMatchObject({
      ariaLabel: "Sorted by Name, ascending",
      name: "ascending",
      reverseTo: "desc",
    });
    expect(describeDirection("Name", "desc")).toMatchObject({
      name: "descending",
      reverseTo: "asc",
    });
  });
});
