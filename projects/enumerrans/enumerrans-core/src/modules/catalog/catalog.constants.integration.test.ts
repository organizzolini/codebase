import { beforeAll, describe, expect, it } from "vitest";

import { classify, createRangeContext } from "../classify/classify.utilities";
import { friendliness } from "../friendliness/friendliness.utilities";
import { followWithExceptions } from "../sequences/sequences.utilities";

import {
  FRIENDLINESS_TAG,
  NO_KNOWN_MEMBERS,
  NO_MEMBERS_IN_RANGE,
  TAGS,
} from "./modules/tags/tags.constants";

// The catalog sweep took 96 s on a passing CI run, against seconds on a laptop.
const TIMEOUT = 300_000;
const MAX = 10_000;

/** The A067698 Robin violators from 3 up to 5040. */
const ROBIN_VIOLATORS = [
  3, 4, 5, 6, 8, 9, 10, 12, 16, 18, 20, 24, 30, 36, 48, 60, 72, 84, 120, 180,
  240, 360, 720, 840, 2520, 5040,
];

/** Every tag each number 1 to MAX carries, by classify, both sequence kinds and friendliness. */
function producedTags(): Map<string, number[]> {
  const context = createRangeContext(MAX);
  const produced = new Map<string, number[]>();
  const add = (tag: string, n: number): void => {
    const list = produced.get(tag) ?? [];
    list.push(n);
    produced.set(tag, list);
  };

  for (let n = 1; n <= MAX; n++) {
    const value = BigInt(n);
    for (const tag of classify(value, context)) add(tag, n);
    add(followWithExceptions(value, "aliquot").tag, n);
    add(followWithExceptions(value, "quasi-aliquot").tag, n);
    add(FRIENDLINESS_TAG[friendliness(value, context)], n);
  }

  return produced;
}

describe("producers", () => {
  let produced: Map<string, number[]>;

  beforeAll(() => {
    produced = producedTags();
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
});
