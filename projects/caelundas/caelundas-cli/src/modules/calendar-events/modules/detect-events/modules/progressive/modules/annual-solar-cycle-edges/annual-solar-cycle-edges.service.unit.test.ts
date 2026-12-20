import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { AnnualSolarCycleService } from "../../../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service";

import { AnnualSolarCycleEdgesService } from "./annual-solar-cycle-edges.service";

describe(AnnualSolarCycleEdgesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(
      AnnualSolarCycleEdgesService,
      {
        mocks: [
          AnnualSolarCycleService,
          BoundarySearchService,
          EphemerisService,
        ],
      },
    );

    expect(instance).toBeInstanceOf(AnnualSolarCycleEdgesService);
  });
});
