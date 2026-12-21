import { beforeAll, describe, expect, it } from "vitest";

import { FIXTURE_TAGS, readValues } from "../../../testing/classify.fixtures";

import { classify, createRangeContext } from "./classify.utilities";

import type { RangeContext, TagSlug } from "./classify.types";

const MAX = 10_000;

// The catalog sweep took 96 s on a passing CI run, against seconds on a laptop.
const TIMEOUT = 300_000;

let context: RangeContext;
let tagsByN: ReadonlySet<TagSlug>[];

/** The integers 1 to MAX that carry a tag, read from the precomputed tag sets. */
function taggedBy(tag: TagSlug): number[] {
  return tagsByN.flatMap((tags, index) => (tags.has(tag) ? [index + 1] : []));
}

describe("classify over n = 1 to 10000", () => {
  beforeAll(() => {
    context = createRangeContext(MAX);
    tagsByN = Array.from({ length: MAX }, (_, index) =>
      classify(BigInt(index + 1), context),
    );
  }, TIMEOUT);

  it.each(FIXTURE_TAGS)(
    "tags %s as its full OEIS sequence",
    (tag, fixture) => {
      expect(taggedBy(tag)).toStrictEqual(readValues(fixture));
    },
    TIMEOUT,
  );
});
