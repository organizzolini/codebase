import { describe, expect, it } from "vitest";

import { readValues } from "../../../testing/classify.fixtures";

import { reachedAliquotSums } from "./sieves.utilities";

/** The values from 2 to maximum that no s(m) takes. */
function untouchableUpTo(reached: Uint8Array, maximum: number): number[] {
  return Array.from({ length: maximum - 1 }, (_, index) => index + 2).filter(
    (value) => reached[value] === 0,
  );
}

describe(reachedAliquotSums, () => {
  it("leaves OEIS A005114 unreached up to 10,000, 1,212 numbers", () => {
    const reached = reachedAliquotSums(10_000);
    const untouchable = untouchableUpTo(reached, 10_000);

    expect(untouchable).toHaveLength(1212);
    expect(untouchable).toStrictEqual(
      readValues("records/a005114.txt").filter((n) => n <= 10_000),
    );
    // The quasi tags of 10,000 read one past the range.
    expect(reached[10_001]).toBe(1);
  });

  it("finds 150,232 untouchable numbers up to 1,000,000", () => {
    const reached = reachedAliquotSums(1_000_000);

    expect(untouchableUpTo(reached, 1_000_000)).toHaveLength(150_232);
  });
});
