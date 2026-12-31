import { ConfigurationService } from "@codometer/input";
import { describe, expect, it } from "vitest";

import {
  ConfigurationSourcesService,
  SnapshotsService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProjectsService } from "../../../projects/projects.service";
import { ReportLocationsService } from "../report-locations/report-locations.service";

import { ProjectReportsService } from "./project-reports.service";

describe(ProjectReportsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectReportsService, {
      mocks: [
        ConfigurationService,
        ConfigurationSourcesService,
        ProjectsService,
        ReportLocationsService,
        SnapshotsService,
      ],
    });

    expect(instance).toBeInstanceOf(ProjectReportsService);
  });
});
