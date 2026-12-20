import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { DailyCyclesBuilderService } from "../../../../../../../perfective/modules/daily-cycles/daily-cycles-builder.service";
import { DailyCyclesService } from "../../../../../../../perfective/modules/daily-cycles/daily-cycles.service";

import { DailyCyclesEdgesService } from "./daily-cycles-edges.service";

describe(DailyCyclesEdgesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(DailyCyclesEdgesService, {
      mocks: [
        BoundarySearchService,
        DailyCyclesBuilderService,
        DailyCyclesService,
        EphemerisService,
      ],
    });

    expect(instance).toBeInstanceOf(DailyCyclesEdgesService);
  });
});
