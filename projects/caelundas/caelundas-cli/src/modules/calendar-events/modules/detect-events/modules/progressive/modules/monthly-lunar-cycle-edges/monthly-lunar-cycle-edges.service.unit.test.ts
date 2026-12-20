import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { MonthlyLunarCycleService } from "../../../../../../../perfective/modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service";

import { MonthlyLunarCycleEdgesService } from "./monthly-lunar-cycle-edges.service";

describe(MonthlyLunarCycleEdgesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      MonthlyLunarCycleEdgesService,
      {
        mocks: [
          BoundarySearchService,
          EphemerisService,
          MonthlyLunarCycleService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(MonthlyLunarCycleEdgesService);
  });
});
