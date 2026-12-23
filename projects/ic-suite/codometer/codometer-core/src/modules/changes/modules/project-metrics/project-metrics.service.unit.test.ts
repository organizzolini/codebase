import { ConfigurationService } from "@codometer/input";
import { ReportsService } from "@codometer/output";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasureService } from "../../../measure/measure.service";
import { SourceScopeService } from "../../../measure/modules/source-scope/source-scope.service";
import { DestinationsService } from "../../../run/modules/destinations/destinations.service";
import { ReportService } from "../../../run/modules/report/report.service";
import { ProjectsService } from "../items/modules/projects/projects.service";

import { ProjectMetricsService } from "./project-metrics.service";

describe(ProjectMetricsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectMetricsService, {
      mocks: [
        ConfigurationService,
        DestinationsService,
        MeasureService,
        ProjectsService,
        ReportService,
        ReportsService,
        SourceScopeService,
      ],
    });

    expect(instance).toBeInstanceOf(ProjectMetricsService);
  });
});
