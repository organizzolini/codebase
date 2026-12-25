import { describe, expect, it } from "vitest";

import { attributeSlug, attributeSlugPath } from "./attributes.utilities";

describe("attributes utilities", () => {
  describe(attributeSlug, () => {
    it.each([
      ["Aspect", "aspect"],
      ["Sign Stay", "sign-stay"],
      ["Sign / Sign", "sign-sign"],
      ["  --Mars's  Retrograde!! ", "mars-s-retrograde"],
      ["Decan 2", "decan-2"],
    ])("slugs %s as %s", (name, slug) => {
      expect(attributeSlug(name)).toBe(slug);
    });

    it("refuses a name with no letters or digits", () => {
      expect(() => attributeSlug(" / ")).toThrow("no letters or digits");
    });
  });

  describe(attributeSlugPath, () => {
    it.each([
      [[], ""],
      [["Body"], "body"],
      [
        ["Body", "Asteroid", "Trans-Neptunian"],
        "body_asteroid_trans-neptunian",
      ],
    ])("joins the slugs of %j as %s", (path, slugPath) => {
      expect(attributeSlugPath(path)).toBe(slugPath);
    });
  });
});
