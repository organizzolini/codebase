import { describe, expect, it } from "vitest";

import { createRangeContext } from "../classify/classify.utilities";

import { computeFriendliness, friendliness } from "./friendliness.utilities";

// The CI runner is 5 to 7 times slower than a laptop, so the build gets room.
const TIMEOUT = 5_000;

describe(friendliness, () => {
  const range = createRangeContext(1000);

  it(
    "tags 5 as solitary, since gcd(5, sigma(5)) = 1",
    () => {
      expect(friendliness(5n, range)).toBe("solitary");
    },
    TIMEOUT,
  );

  it(
    "tags 6 and 28 as friendly, sharing abundancy 2",
    () => {
      expect(friendliness(6n, range)).toBe("friendly");
      expect(friendliness(28n, range)).toBe("friendly");
    },
    TIMEOUT,
  );

  it(
    "tags 10 as unknown",
    () => {
      expect(friendliness(10n, range)).toBe("unknown");
    },
    TIMEOUT,
  );

  it(
    "computes 6 as unknown when its only friend lies above the context's max",
    () => {
      expect(computeFriendliness(6n, createRangeContext(10))).toBe("unknown");
    },
    TIMEOUT,
  );

  it(
    "throws a RangeError for n above the context's max",
    () => {
      expect(() => friendliness(11n, createRangeContext(10))).toThrow(
        RangeError,
      );
    },
    TIMEOUT,
  );

  it(
    "throws a RangeError for a known value above the context's max, before its lookup",
    () => {
      expect(() => friendliness(24n, createRangeContext(10))).toThrow(
        RangeError,
      );
    },
    TIMEOUT,
  );

  it(
    "throws a RangeError rather than read past a sigma table shorter than max",
    () => {
      const truncated = {
        ...createRangeContext(10),
        sigma: new Float64Array(3),
      };

      expect(() => computeFriendliness(5n, truncated)).toThrow(RangeError);
    },
    TIMEOUT,
  );

  it(
    "answers repeated calls on one context alike",
    () => {
      const first = [6n, 10n, 28n].map((n) => friendliness(n, range));

      expect(first).toStrictEqual(["friendly", "unknown", "friendly"]);
      expect([6n, 10n, 28n].map((n) => friendliness(n, range))).toStrictEqual(
        first,
      );
    },
    TIMEOUT,
  );
});
