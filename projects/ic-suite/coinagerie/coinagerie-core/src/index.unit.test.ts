import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("coinagerie-core index", () => {
  it("exports the run, the measurement, both comparisons, and the formats", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "BranchComparisonModule",
        "BranchComparisonService",
        "COLLECT_FORMATS",
        "ComparisonModule",
        "ComparisonService",
        "findModeConflict",
        "MeasurementModule",
        "MeasurementService",
        "NOTHING_CHANGED",
        "RunModule",
        "RunService",
      ].toSorted(),
    );
  });
});
