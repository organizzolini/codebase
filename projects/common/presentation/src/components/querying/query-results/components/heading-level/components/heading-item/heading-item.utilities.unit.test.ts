import { describe, expect, it } from "vitest";

import { formatValue } from "./heading-item.utilities";

describe(formatValue, () => {
  it.each([
    [7 / 3, "2.3333"],
    [2, "2"],
    [null, "—"],
    [undefined, "—"],
  ])("writes %s as %s", (value, text) => {
    expect(formatValue(value)).toBe(text);
  });
});
