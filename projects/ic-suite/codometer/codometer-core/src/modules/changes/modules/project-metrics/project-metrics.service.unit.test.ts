import { ConfigurationService } from "@codometer/input";
import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SourceScopeService } from "../../../measure/modules/source-scope/source-scope.service";
import { DestinationsService } from "../../../run/modules/destinations/destinations.service";
import { ReportService } from "../../../run/modules/report/report.service";
import { ProjectsService } from "../projects/projects.service";

import { ProjectMetricsService } from "./project-metrics.service";

import type { MeasurementResult } from "../../../measure/measure.types";

describe(ProjectMetricsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ProjectMetricsService, {
      mocks: [
        ConfigurationService,
        DestinationsService,
        ProjectsService,
        ReportService,
        SourceScopeService,
      ],
    });

    expect(instance).toBeInstanceOf(ProjectMetricsService);
  });

  it.each([
    [
      "where a path starts, and no other name that holds it",
      "/app",
      "/app/src/app/page.tsx, src/app/a.ts, /apps/a, /app-two, /app.bak, https://x.dev/app/docs, file:///app/a.ts, '/app' and in /app",
      "src/app/page.tsx, src/app/a.ts, /apps/a, /app-two, /app.bak, https://x.dev/app/docs, file://a.ts, '.' and in .",
    ],
    [
      "not at all when it is the filesystem's root",
      "/",
      "/srv/a.ts and src/a.ts",
      "/srv/a.ts and src/a.ts",
    ],
  ])("takes the checkout out of a failure %s", async (_, root, text, clean) => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(ProjectMetricsService, {
      mocks: [
        ConfigurationService,
        DestinationsService,
        ProjectsService,
        ReportService,
        SourceScopeService,
      ],
    });
    mock(ReportService).build.mockReturnValue({
      failures: [{ kind: "input", reason: text, subject: text }],
      targets: [],
    });
    const snapshot = { directory: "/scratch/side", paths: [] };

    const { failures } = instance.collectMetrics(
      {
        after: snapshot,
        before: snapshot,
        files: [],
        renames: new Map(),
        root,
      },
      [
        {
          measured: { after: createMock<MeasurementResult>() },
          skipped: [],
          target: {
            before: ".",
            configurationPath: "/c.ts",
            name: "a",
            root: ".",
          },
        },
      ],
    );

    expect(failures).toStrictEqual([
      { project: "a", reason: clean, subject: clean },
    ]);
  });
});
