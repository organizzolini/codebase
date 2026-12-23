import { describe, expect, it } from "vitest";

import { aliquotSum } from "../divisors/divisors.utilities";

import { reachedAliquotSums } from "./sieves.utilities";

/** The flags found by computing s(m) for every m below the square of max + 1. */
function bruteForce(maximum: number): Uint8Array {
  const reached = new Uint8Array(maximum + 2);
  // s(m) > sqrt(m) for composite m, and s(p) = 1, so no larger m adds a value.
  for (let m = 1; m < (maximum + 1) ** 2; m++) {
    const s = Number(aliquotSum(BigInt(m)));
    if (s >= 1 && s <= maximum + 1) reached[s] = 1;
  }

  return reached;
}

describe(reachedAliquotSums, () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 24, 25, 200])(
    "matches a brute-force s(m) table at max = %d",
    (maximum) => {
      expect(reachedAliquotSums(maximum)).toStrictEqual(bruteForce(maximum));
    },
  );
});
