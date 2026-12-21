import { readFileSync } from "node:fs";

import { beforeAll, describe, expect, it } from "vitest";

import { createRangeContext } from "../classify/classify.utilities";

import { FRIENDLINESS_KNOWN_RESULTS } from "./friendliness.constants";
import { computeFriendliness, friendliness } from "./friendliness.utilities";

import type { RangeContext } from "../classify/classify.types";

const MAX = 10_000;

// The catalog sweep took 96 s on a passing CI run, against seconds on a laptop.
const TIMEOUT = 300_000;

let context: RangeContext;

/** The OEIS terms of a fixture, read from its checked-in file. */
function readTerms(fixture: string): { value: bigint }[] {
  return readFileSync(
    new URL(
      `../../../testing/fixtures/friendliness/${fixture}`,
      import.meta.url,
    ),
    "utf8",
  )
    .split("\n")
    .filter((line) => line !== "" && !line.startsWith("#"))
    .flatMap((line) =>
      line.split(" ").map((term) => ({ value: BigInt(term) })),
    );
}

describe("friendliness over n = 1 to 10000", () => {
  beforeAll(() => {
    context = createRangeContext(MAX);
  }, TIMEOUT);

  it.each(readTerms("a074902.txt"))(
    "tags $value as friendly",
    ({ value }) => {
      expect(friendliness(value, context)).toBe("friendly");
    },
    TIMEOUT,
  );

  it.each(readTerms("a095739.txt"))(
    "tags $value as solitary",
    ({ value }) => {
      expect(friendliness(value, context)).toBe("solitary");
    },
    TIMEOUT,
  );

  it.each(FRIENDLINESS_KNOWN_RESULTS)(
    "keeps the computed friendliness of $value and reports its known one",
    (entry) => {
      expect(computeFriendliness(entry.value, context)).toBe(entry.computed);
      expect(entry.computed).not.toBe(entry.known);
      expect(friendliness(entry.value, context)).toBe(entry.known);
    },
    TIMEOUT,
  );
});
