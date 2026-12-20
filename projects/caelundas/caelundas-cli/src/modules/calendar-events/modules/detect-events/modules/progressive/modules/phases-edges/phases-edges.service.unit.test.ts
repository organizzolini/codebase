import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import { PhasesService } from "../../../../../../../perfective/modules/orbital-events/modules/phases/phases.service";

import { PhasesEdgesService } from "./phases-edges.service";

describe(PhasesEdgesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(PhasesEdgesService, {
      mocks: [
        BoundarySearchService,
        EphemerisService,
        MathService,
        PhasesService,
      ],
    });

    expect(instance).toBeInstanceOf(PhasesEdgesService);
  });
});
