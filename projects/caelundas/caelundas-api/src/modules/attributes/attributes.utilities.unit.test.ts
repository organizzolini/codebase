import { describe, expect, it } from "vitest";

import { toExternalKey, toExternalKeySql } from "./attributes.utilities";

describe("attributes utilities", () => {
  it("writes a stored key hyphenated, leaving a hyphenated one alone", () => {
    expect(toExternalKey("event_subtype_sign-transit")).toBe(
      "event-subtype-sign-transit",
    );
  });

  it("writes the same over a column", () => {
    expect(toExternalKeySql("a.key")).toBe("replace(a.key, '_', '-')");
  });
});
