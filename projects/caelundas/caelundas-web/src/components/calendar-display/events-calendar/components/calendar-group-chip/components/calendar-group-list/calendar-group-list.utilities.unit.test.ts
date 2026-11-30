import { describe, expect, it } from "vitest";

import { getEventOutline } from "./calendar-group-list.utilities";

describe(getEventOutline, () => {
  it("mixes the event color into the border", () => {
    expect(getEventOutline("#ff0000")?.borderColor).toContain("#ff0000");
  });

  it("leaves the plain border without a color", () => {
    expect(getEventOutline(null)).toBeUndefined();
  });
});
