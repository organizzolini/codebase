import { beforeAll, describe, expect, it } from "vitest";

import { classify, createRangeContext } from "../classify/classify.utilities";
import { friendliness } from "../friendliness/friendliness.utilities";
import {
  sequenceFateOf,
  sequenceFates,
} from "../sequences/sequences.utilities";

import {
  ATTRIBUTES,
  IMPLIED_VALUES,
} from "./modules/attributes/attributes.constants";
import {
  CARRIED_BRANCHES,
  FRIENDLINESS_TAG,
  NO_KNOWN_MEMBERS,
  NO_MEMBERS_IN_RANGE,
  TAGS,
} from "./modules/tags/tags.constants";

import type { CatalogTagSlug } from "./catalog.types";

// The catalog sweep took 96 s on a passing CI run, against seconds on a laptop.
const TIMEOUT = 300_000;
const MAX = 10_000;

/** The A067698 Robin violators from 3 up to 5040. */
const ROBIN_VIOLATORS = [
  3, 4, 5, 6, 8, 9, 10, 12, 16, 18, 20, 24, 30, 36, 48, 60, 72, 84, 120, 180,
  240, 360, 720, 840, 2520, 5040,
];

/** The branches whose children split every number cleanly. */
const CLEAN_SPLITS: CatalogTagSlug[] = [
  "magnitude",
  "primality",
  "abundance",
  "friendliness",
  "aliquot-fate",
  "touchability",
  "quasi-abundance",
  "quasi-aliquot-fate",
  "quasi-touchability",
];

const PARENTS = new Map<string, readonly string[]>(
  TAGS.map((tag) => [tag.slug, tag.parents]),
);

/** The tags of each number 1 to MAX, by classify, both sequence kinds and friendliness. */
function tagsByNumber(): Set<string>[] {
  const context = createRangeContext(MAX);
  const fates = sequenceFates(MAX);

  return Array.from({ length: MAX }, (_, index) => {
    const value = BigInt(index + 1);

    return new Set<string>([
      ...classify(value, context),
      FRIENDLINESS_TAG[friendliness(value, context)],
      sequenceFateOf(fates, "aliquot", index + 1).tag,
      sequenceFateOf(fates, "quasi-aliquot", index + 1).tag,
    ]);
  });
}

/** The tags and every tag above them. */
function withParents(tags: ReadonlySet<string>): Set<string> {
  const all = new Set<string>(tags);
  for (const slug of all) {
    for (const parent of PARENTS.get(slug) ?? []) all.add(parent);
  }

  return all;
}

describe("producers", () => {
  let tagged: Set<string>[];
  const produced = new Map<string, number[]>();

  beforeAll(() => {
    tagged = tagsByNumber();
    for (const [index, tags] of tagged.entries()) {
      for (const tag of tags) {
        const list = produced.get(tag) ?? [];
        list.push(index + 1);
        produced.set(tag, list);
      }
    }
  }, TIMEOUT);

  const parents = new Set(TAGS.flatMap((tag) => tag.parents));
  const leaves = TAGS.filter((tag) => !parents.has(tag.slug)).map(
    (tag) => tag.slug,
  );
  const exempt = [...NO_KNOWN_MEMBERS, ...NO_MEMBERS_IN_RANGE];

  it("produces every leaf tag up to 10000 unless it is exempt for having no member in range", () => {
    const missing = leaves.filter(
      (slug) => !produced.has(slug) && !exempt.includes(slug),
    );

    expect(missing).toStrictEqual([]);
  });

  it("produces no tag from either no-member list, known or in range", () => {
    const found = exempt.filter((slug) => produced.has(slug));

    expect(found).toStrictEqual([]);
  });

  it("tags exactly the 26 Robin violators of A067698 from 3 up to 5040", () => {
    expect(produced.get("robin-violator")).toStrictEqual(ROBIN_VIOLATORS);
  });

  it("produces no branch but the ones a number carries itself", () => {
    const carried = [...parents].filter((slug) => produced.has(slug));

    expect(carried.toSorted()).toStrictEqual([...CARRIED_BRANCHES].toSorted());
  });

  it("gives every tagged number each parent that is itself a tag", () => {
    const orphans = tagged.flatMap((tags, index) =>
      [...tags].flatMap((tag) =>
        (PARENTS.get(tag) ?? [])
          .filter((parent) => produced.has(parent) && !tags.has(parent))
          .map((parent) => `${index + 1}: ${tag} without ${parent}`),
      ),
    );

    expect(orphans).toStrictEqual([]);
  });

  /** Whether a number counts under a value, itself or below. */
  const counts = (tags: ReadonlySet<string>, value: string): boolean =>
    CARRIED_BRANCHES.includes(value)
      ? tags.has(value)
      : withParents(tags).has(value);
  const implications = Object.entries(IMPLIED_VALUES).flatMap(
    ([narrow, implied]) => implied.map((wide) => [narrow, wide] as const),
  );

  it.each(implications)("counts every %s number under %s", (narrow, wide) => {
    const missed = tagged.flatMap((tags, index) =>
      tags.has(narrow) && !counts(tags, wide) ? [index + 1] : [],
    );

    expect(missed).toStrictEqual([]);
  });

  it("names every implying value with no number up to 10000 to prove it", () => {
    const unproven = implications
      .map(([narrow]) => narrow)
      .filter((narrow) => !produced.has(narrow));

    expect([...new Set(unproven)].toSorted()).toStrictEqual([
      "quad-perfect",
      "quasi-aspiring",
      "quasi-perfect",
      "quasi-sociable",
      "sociable",
    ]);
  });

  it("leaves the count of every value unchanged by the implications", () => {
    const values = new Set<string>(
      ATTRIBUTES.flatMap((attribute) =>
        "values" in attribute ? attribute.values : [],
      ),
    );

    const changed = [...values].filter((value) => {
      const implying = implications.flatMap(([narrow, wide]) =>
        wide === value ? [narrow] : [],
      );
      const own = tagged.filter((tags) => counts(tags, value)).length;
      const implied = tagged.filter(
        (tags) =>
          counts(tags, value) || implying.some((narrow) => tags.has(narrow)),
      ).length;

      return own !== implied;
    });

    expect(changed).toStrictEqual([]);
  });

  it.each(CLEAN_SPLITS)(
    "puts every number under exactly one child of %s",
    (branch) => {
      const children = TAGS.filter((tag) => tag.parents.includes(branch)).map(
        (tag) => tag.slug,
      );

      const split = tagged.flatMap((tags, index) => {
        const all = withParents(tags);
        const held = children.filter((child) => all.has(child));

        return held.length === 1 ? [] : [`${index + 1}: ${held.join(" ")}`];
      });

      expect(split).toStrictEqual([]);
    },
  );
});
