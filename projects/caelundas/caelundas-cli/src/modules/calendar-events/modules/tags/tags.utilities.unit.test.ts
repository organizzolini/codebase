import { describe, expect, it } from "vitest";

import {
  byLastWord,
  family,
  field,
  noted,
  rows,
  tagSlug,
  tagSlugPath,
} from "./tags.utilities";

describe("tags utilities", () => {
  it("builds a field from its values", () => {
    const icon = byLastWord({ Rise: "sunrise" });
    const values = [
      ...family(icon, noted(["morning rise"], { "Morning Rise": "n" }), "a"),
      ...rows([["Set", "sunset", "m"]]),
    ];

    expect(field("Lunar", ["Phase", "moon", "o"], values)).toStrictEqual({
      icon: "moon",
      name: "Phase",
      note: "o",
      section: "Lunar",
      values: [
        { icon: "sunrise", name: "Morning Rise", note: "n", section: "a" },
        { icon: "sunset", name: "Set", note: "m" },
      ],
    });
  });

  describe(tagSlug, () => {
    it.each([
      ["Aspect", "aspect"],
      ["Sign Stay", "sign-stay"],
      ["Sign / Sign", "sign-sign"],
      ["  --Mars's  Retrograde!! ", "mars-s-retrograde"],
      ["Decan 2", "decan-2"],
    ])("slugs %s as %s", (name, slug) => {
      expect(tagSlug(name)).toBe(slug);
    });

    it("refuses a name with no letters or digits", () => {
      expect(() => tagSlug(" / ")).toThrow("no letters or digits");
    });
  });

  describe(tagSlugPath, () => {
    it.each([
      [[], ""],
      [["Body"], "body"],
      [
        ["Body", "Asteroid", "Trans-Neptunian"],
        "body_asteroid_trans-neptunian",
      ],
    ])("joins the slugs of %j as %s", (path, slugPath) => {
      expect(tagSlugPath(path)).toBe(slugPath);
    });
  });
});
