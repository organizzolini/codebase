import { describe, expect, it } from "vitest";

import { slugify } from "../database/modules/name-format/database.utilities";

import {
  SUBJECT_CATEGORY_SEEDS,
  SUBJECT_DETAIL_CATEGORY_SLUGS,
} from "./subject.constants";

import type { SubjectCategorySeed } from "./subject.types";

const KEBAB_CASE_PATTERN = /^[a-z]+(?:-[a-z]+)*$/u;

/** The slug a category is stored under: the stated one, else the slug of its name. */
function slugOf({ name, slug }: SubjectCategorySeed): string {
  return slug ?? slugify(name);
}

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
      SUBJECT_CATEGORY_SEEDS.slice(-7).map((seed) => slugOf(seed)),
    ).toStrictEqual(NEW_CATEGORY_SLUGS);
  });

  it("names every category once, with a kebab case slug", () => {
    const names = SUBJECT_CATEGORY_SEEDS.map(({ name }) => name);
    const slugs = SUBJECT_CATEGORY_SEEDS.map((seed) => slugOf(seed));

    expect(new Set(names).size).toBe(names.length);
    expect(new Set(slugs).size).toBe(slugs.length);

    for (const slug of slugs) {
      expect(slug).toMatch(KEBAB_CASE_PATTERN);
    }
  });

  it("keeps the names and slugs subjects.py gives the existing categories", () => {
    const slugsByName = new Map(
      SUBJECT_CATEGORY_SEEDS.map((seed) => [seed.name, slugOf(seed)]),
    );

    expect(slugsByName.get("Astrology Sign")).toBe("astrology-sign");
    expect(slugsByName.get("Sephiroth")).toBe("sephiroth");
  });

  it("registers every typed table to its own seeded category", () => {
    const categorySlugs = new Set(
      SUBJECT_CATEGORY_SEEDS.map((seed) => slugOf(seed)),
    );
    const registeredSlugs = [...SUBJECT_DETAIL_CATEGORY_SLUGS.values()];

    expect(new Set(registeredSlugs).size).toBe(registeredSlugs.length);

    for (const slug of registeredSlugs) {
      expect(categorySlugs.has(slug)).toBe(true);
    }
  });
});
