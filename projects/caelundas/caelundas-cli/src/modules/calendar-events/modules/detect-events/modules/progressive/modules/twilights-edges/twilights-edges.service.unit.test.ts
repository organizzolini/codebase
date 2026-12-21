import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { TwilightsService } from "../../../../../../../perfective/modules/twilights/twilights.service";

import { TwilightsEdgesService } from "./twilights-edges.service";

describe(TwilightsEdgesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(TwilightsEdgesService, {
      mocks: [BoundarySearchService, EphemerisService, TwilightsService],
    });

    expect(instance).toBeInstanceOf(TwilightsEdgesService);
  });
});
