import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("callidescope-core index", () => {
  it("exports what the hosts run a trace with", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual(
      [
        "AddressLookupModule",
        "AddressLookupService",
        "AddressService",
        "BranchComparisonModule",
        "BranchComparisonService",
        "CallidescopeModule",
        "CallidescopeService",
        "FileFilterService",
        "LimitsModule",
        "LimitsService",
        "NOTHING_CHANGED",
        "ProgramConfigurationError",
        "readComparisonReport",
        "readMaximumCharacters",
        "refuseComparisonOutput",
        "RunModule",
        "RunService",
        "WorkspaceModule",
      ].toSorted(),
    );
  });
});
