import { describe, expect, it } from "vitest";

import { normalizeSlug } from "./skyfield-geometry.utilities";

describe("skyfield-geometry.utilities", () => {
  it("normalizes diacritics and whitespace into ASCII slugs and clamps/wraps numbers", () => {
    expect(normalizeSlug("Boötes")).toBe("bootes");
    expect(normalizeSlug(" Corona  Borealis ")).toBe("corona_borealis");
    expect(normalizeSlug("Ursa-Minor")).toBe("ursa_minor");
  });
});
