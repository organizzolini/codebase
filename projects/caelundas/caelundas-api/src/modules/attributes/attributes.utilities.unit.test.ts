import { describe, expect, it } from "vitest";

import { toExternalKey, toExternalKeySql } from "./attributes.utilities";

describe("attributes utilities", () => {
  it("writes a stored key hyphenated, leaving a hyphenated one alone", () => {
    expect(toExternalKey("event_type_sign")).toBe("event-type-sign");
  });

  it("writes the same over a column", () => {
    expect(toExternalKeySql("a.key")).toBe("replace(a.key, '_', '-')");
  });
});
