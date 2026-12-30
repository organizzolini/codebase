import { ConfigurationService } from "@codometer/input";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasureService } from "../../../measure/measure.service";
import { SourceScopeService } from "../../../measure/modules/source-scope/source-scope.service";
import { DestinationsService } from "../../../run/modules/destinations/destinations.service";
import { ReportService } from "../../../run/modules/report/report.service";

import { SideMeasurementService } from "./side-measurement.service";

describe(SideMeasurementService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SideMeasurementService, {
      mocks: [
        ConfigurationService,
        DestinationsService,
        MeasureService,
        ReportService,
        SourceScopeService,
      ],
    });

    expect(instance).toBeInstanceOf(SideMeasurementService);
  });
});
