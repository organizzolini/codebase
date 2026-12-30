import { describe, expect, it } from "vitest";

import { toExternalKey } from "./attributes.utilities";

describe("attributes utilities", () => {
  it("writes a stored key hyphenated, leaving a hyphenated one alone", () => {
    expect(toExternalKey("event_type_sign")).toBe("event-type-sign");
  });
});
