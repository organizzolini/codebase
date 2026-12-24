import { describe, expect, it } from "vitest";

import { roundSkyPoint } from "./skyfield-lines.utilities";

describe(roundSkyPoint, () => {
  it.each([
    [
      [1.234_567_8, -5.678_912_3],
      [1.234_57, -5.6789],
    ],
    [
      [23.999_999_9, 10],
      [0, 10],
    ],
    [
      [-0.000_000_1, -0.000_000_1],
      [0, 0],
    ],
  ] as const)("rounds %j to %j", (point, rounded) => {
    expect(roundSkyPoint(point)).toStrictEqual(rounded);
  });
});
