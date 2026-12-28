import { ConfigurationService } from "@codometer/input";
import { describe, expect, it, vi } from "vitest";

import {
  EntriesService,
  ProjectMovesService,
  ScratchService,
  SnapshotsService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MissingChangesError } from "./changes.constants";
import { ChangesService } from "./changes.service";
import { BranchMeasurementService } from "./modules/branch-measurement/branch-measurement.service";
import { BundleSizesService } from "./modules/bundle-sizes/bundle-sizes.service";
import { ReportLocationsService } from "./modules/bundle-sizes/modules/report-locations/report-locations.service";
import { ClassificationService } from "./modules/classification/classification.service";
import { ItemsService } from "./modules/items/items.service";
import { ProjectMetricsService } from "./modules/project-metrics/project-metrics.service";
import { ProjectsService } from "./modules/projects/projects.service";

import type { ResolvedCodometerConfiguration } from "@codometer/input";

const configuration: ResolvedCodometerConfiguration = {
  custom: [],
  defaultInput: undefined,
  exclude: [],
  excludeFrom: [],
  format: "markdown",
  inputs: [],
  limits: [],
  outputs: [],
  python: { command: "python3" },
};

const MOCKS = [
  BranchMeasurementService,
  BundleSizesService,
  ClassificationService,
  ConfigurationService,
  ItemsService,
  ProjectMetricsService,
  EntriesService,
  ProjectMovesService,
  ProjectsService,
  ReportLocationsService,
  ScratchService,
  SnapshotsService,
];

describe(ChangesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ChangesService, {
      mocks: MOCKS,
    });

    expect(instance).toBeInstanceOf(ChangesService);
  });

  it("refuses a configuration with no changes before reading the branch", async () => {
    expect.hasAssertions();

    const { instance, module } = await buildTestingModule(ChangesService, {
      mocks: MOCKS,
    });
    const snapshots = module.get(SnapshotsService);
    vi.mocked(
      module.get(ConfigurationService).loadConfiguration,
    ).mockResolvedValue(configuration);

    await expect(
      instance.report({
        base: "main",
        baselineDirectory: undefined,
        configurationPath: "codometer.config.json",
        head: undefined,
        workingDirectory: "/repository",
      }),
    ).rejects.toThrow(MissingChangesError);
    expect(snapshots.open).not.toHaveBeenCalled();
  });

  it("names the snapshots so its own leftovers are cleared", async () => {
    expect.hasAssertions();

    const { instance, module } = await buildTestingModule(ChangesService, {
      mocks: MOCKS,
    });
    const snapshots = module.get(SnapshotsService);
    vi.mocked(
      module.get(ConfigurationService).loadConfiguration,
    ).mockResolvedValue({
      ...configuration,
      changes: {
        ignore: [],
        projects: {
          configuration: "codometer.config.json",
          marker: "**/project.json",
        },
        types: [],
      },
    });
    vi.mocked(snapshots.open).mockImplementation(() => {
      throw new Error("opened");
    });

    await expect(
      instance.report({
        base: "main",
        baselineDirectory: undefined,
        configurationPath: "codometer.config.json",
        head: undefined,
        workingDirectory: "/repository",
      }),
    ).rejects.toThrow("opened");
    expect(snapshots.open).toHaveBeenCalledWith({
      base: "main",
      head: undefined,
      prefix: "codometer-changes-",
      workingDirectory: "/repository",
    });
  });
});
