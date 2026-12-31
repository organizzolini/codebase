import { ConfigurationService } from "@codometer/input";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DestinationsService } from "../../../../../run/modules/destinations/destinations.service";

import { ReportLocationsService } from "./report-locations.service";

describe(ReportLocationsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReportLocationsService, {
      mocks: [ConfigurationService, DestinationsService],
    });

    expect(instance).toBeInstanceOf(ReportLocationsService);
  });
});
