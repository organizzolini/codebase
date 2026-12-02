import { describe, expect, it } from "vitest";

import { SUBJECT_CATEGORY_SEEDS } from "./subject.constants";

const KEBAB_CASE_PATTERN = /^[a-z]+(?:-[a-z]+)*$/u;

const NEW_CATEGORY_SLUGS = [
  "body-region",
  "hand-region",
  "hand-phalanx",
  "palm-line",
  "sin",
  "virtue",
  "angelic-choir",
];

describe("subject category seeds", () => {
  it("holds the 22 categories of subjects.py and the 7 new ones", () => {
    expect(SUBJECT_CATEGORY_SEEDS).toHaveLength(29);
    expect(
      SUBJECT_CATEGORY_SEEDS.slice(-7).map(({ slug }) => slug),
    ).toStrictEqual(NEW_CATEGORY_SLUGS);
  });

  it("names every category once, with a kebab case slug", () => {
    const names = SUBJECT_CATEGORY_SEEDS.map(({ name }) => name);
    const slugs = SUBJECT_CATEGORY_SEEDS.map(({ slug }) => slug);

    expect(new Set(names).size).toBe(names.length);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const slug of slugs) {
      expect(slug).toMatch(KEBAB_CASE_PATTERN);
    }
  });

  it("keeps the names and slugs subjects.py gives the existing categories", () => {
    expect(SUBJECT_CATEGORY_SEEDS).toContainEqual({
      name: "Astrology Sign",
      slug: "astrology-sign",
    });
    expect(SUBJECT_CATEGORY_SEEDS).toContainEqual({
      name: "Sephiroth",
      slug: "sephiroth",
    });
  });
});
