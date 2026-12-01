import { describe, expect, it } from "vitest";

import { getEventOutline } from "./calendar-group-list.utilities";

describe(getEventOutline, () => {
  it("is one translucent neutral from the foreground, whatever a card's color", () => {
    expect(getEventOutline().borderColor).toContain("var(--foreground)");
    expect(getEventOutline().borderColor).toContain("transparent");
  });
});
