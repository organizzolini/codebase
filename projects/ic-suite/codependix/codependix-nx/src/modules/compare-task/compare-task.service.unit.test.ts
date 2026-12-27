import {
  BranchComparisonService,
  NothingComparedError,
} from "@codependix/core";
import { ComparisonReportService } from "@codependix/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { ComparisonDeliveryService } from "@codebase/processes";
import { captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PluginService } from "../plugin/plugin.service";

import { CompareTaskService } from "./compare-task.service";
import { AffectedProjectsService } from "./modules/affected-projects/affected-projects.service";

import type { DeepMocked } from "@golevelup/ts-vitest";
import type { ExecutorContext } from "@nx/devkit";

const CONFIGURATION = "codependix.config.ts";

const context = createMock<ExecutorContext>({
  nxJsonConfiguration: {},
  root: "/workspace",
  targetName: "codependix-compare",
});

describe(CompareTaskService, () => {
  let affectedProjectsService: DeepMocked<AffectedProjectsService>;
  let branchComparisonService: DeepMocked<BranchComparisonService>;
  let comparisonDeliveryService: DeepMocked<ComparisonDeliveryService>;
  let service: CompareTaskService;

  beforeEach(async () => {
    affectedProjectsService = createMock<AffectedProjectsService>();
    branchComparisonService = createMock<BranchComparisonService>();
    comparisonDeliveryService = createMock<ComparisonDeliveryService>();
    comparisonDeliveryService.readDestination.mockReturnValue({
      maximumCharacters: undefined,
      output: undefined,
    });
    ({ instance: service } = await buildTestingModule(CompareTaskService, {
      providers: [
        { provide: AffectedProjectsService, useValue: affectedProjectsService },
        { provide: BranchComparisonService, useValue: branchComparisonService },
        {
          provide: ComparisonDeliveryService,
          useValue: comparisonDeliveryService,
        },
        {
          provide: ComparisonReportService,
          useValue: createMock<ComparisonReportService>(),
        },
        {
          provide: PluginService,
          useValue: createMock<PluginService>({
            resolveConfigurationPath: () => CONFIGURATION,
          }),
        },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CompareTaskService, {
      mocks: [
        AffectedProjectsService,
        BranchComparisonService,
        ComparisonDeliveryService,
        ComparisonReportService,
        PluginService,
      ],
    });

    expect(instance).toBeInstanceOf(CompareTaskService);
  });

  it("compares the one project it is given", async () => {
    await service.runExecutor({
      context,
      options: {
        configuration: CONFIGURATION,
        projectDirectory: "packages/alpha",
      },
    });

    expect(
      branchComparisonService.compareReferences,
    ).toHaveBeenCalledExactlyOnceWith({
      base: undefined,
      configurationPath: CONFIGURATION,
      head: undefined,
      projects: "packages/alpha",
      workingDirectory: "/workspace",
    });
    expect(affectedProjectsService.list).not.toHaveBeenCalled();
  });

  it("delivers nothing when no project is affected", async () => {
    captureOutput();
    affectedProjectsService.list.mockReturnValue({
      base: "main",
      directories: [],
      formerDirectories: [],
    });

    await service.runExecutor({
      context,
      options: { configuration: CONFIGURATION },
    });

    expect(
      comparisonDeliveryService.deliverNothing,
    ).toHaveBeenCalledExactlyOnceWith({
      maximumCharacters: undefined,
      output: undefined,
    });
    expect(branchComparisonService.compareReferences).not.toHaveBeenCalled();
  });

  // Such as a deleted fixture's `package.json`.
  it("delivers nothing when a deleted folder alone was compared and held no project", async () => {
    const output = captureOutput();
    affectedProjectsService.list.mockReturnValue({
      base: "main",
      directories: [],
      formerDirectories: ["fixtures/plain"],
    });
    branchComparisonService.compareReferences.mockRejectedValue(
      new NothingComparedError(),
    );

    await service.runExecutor({
      context,
      options: { configuration: CONFIGURATION },
    });

    expect(output.stdout()).toBe("No affected projects to compare.\n");
    expect(
      comparisonDeliveryService.deliverNothing,
    ).toHaveBeenCalledExactlyOnceWith({
      maximumCharacters: undefined,
      output: undefined,
    });
    expect(comparisonDeliveryService.deliver).not.toHaveBeenCalled();
  });

  it.each([
    { error: new NothingComparedError(), projectDirectory: "packages/alpha" },
    { error: new Error("unreadable"), projectDirectory: undefined },
  ])(
    "fails when comparing $projectDirectory ends in $error.name",
    async ({ error, projectDirectory }) => {
      affectedProjectsService.list.mockReturnValue({
        base: "main",
        directories: [],
        formerDirectories: ["packages/gone"],
      });
      branchComparisonService.compareReferences.mockRejectedValue(error);

      await expect(
        service.runExecutor({
          context,
          options: { configuration: CONFIGURATION, projectDirectory },
        }),
      ).rejects.toBe(error);
    },
  );
});
