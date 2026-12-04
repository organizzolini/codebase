import { describe, expect, it } from "vitest";

import { getEventOutline } from "./calendar-group-list.utilities";

describe(getEventOutline, () => {
  it("is one translucent neutral from the foreground, whatever a card's color", () => {
    // The token holds bare components, so it must sit inside hsl() to be a color.
    expect(getEventOutline().borderColor).toContain("hsl(var(--foreground))");
    expect(getEventOutline().borderColor).toContain("transparent");
  });
});
