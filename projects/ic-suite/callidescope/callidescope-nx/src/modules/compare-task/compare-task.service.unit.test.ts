import {
  BranchComparisonService,
  NothingComparedError,
} from "@callidescope/core";
import { ComparisonReportService } from "@callidescope/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { ComparisonDeliveryService } from "@codebase/processes";
import { captureOutput } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "../options/options.service";

import { CompareTaskService } from "./compare-task.service";
import { AffectedProjectsService } from "./modules/affected-projects/affected-projects.service";

import type { DeepMocked } from "@golevelup/ts-vitest";
import type { ExecutorContext } from "@nx/devkit";

const CONFIGURATION = "configuration/callidescope.config.ts";

const context = createMock<ExecutorContext>({
  nxJsonConfiguration: {},
  root: "/workspace",
  targetName: "callidescope-compare",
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
          provide: OptionsService,
          useValue: createMock<OptionsService>({
            readConfiguration: () => CONFIGURATION,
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
        OptionsService,
      ],
    });

    expect(instance).toBeInstanceOf(CompareTaskService);
  });

  it("compares the one project it is given", async () => {
    await expect(
      service.runExecutor({
        context,
        options: {
          configuration: CONFIGURATION,
          projectDirectory: "packages/alpha",
        },
      }),
    ).resolves.toStrictEqual({ success: true });

    expect(branchComparisonService.compareReferences).toHaveBeenCalledWith({
      base: undefined,
      configurationPath: CONFIGURATION,
      directories: ["packages/alpha"],
      head: undefined,
      workingDirectory: "/workspace",
    });
    expect(affectedProjectsService.list).not.toHaveBeenCalled();
  });

  it.each([
    { expected: "develop", options: {}, title: "the workspace's own" },
    {
      expected: "release",
      options: { base: "release" },
      title: "the one named",
    },
  ])("compares with $title base", async ({ expected, options }) => {
    affectedProjectsService.list.mockResolvedValue({
      base: expected,
      directories: ["packages/alpha"],
      optionalDirectories: ["."],
    });

    for (const projectDirectory of [undefined, "packages/alpha"]) {
      await service.runExecutor({
        context: {
          ...context,
          nxJsonConfiguration: { defaultBase: "develop" },
          root: "/workspace",
        },
        options: { ...options, configuration: CONFIGURATION, projectDirectory },
      });
    }

    expect(affectedProjectsService.list).toHaveBeenCalledWith(
      expect.objectContaining({ base: expected }),
    );
    expect(branchComparisonService.compareReferences).toHaveBeenLastCalledWith(
      expect.objectContaining({ base: expected }),
    );
    expect(branchComparisonService.compareReferences).toHaveBeenCalledWith(
      expect.objectContaining({
        directories: ["packages/alpha"],
        optionalDirectories: ["."],
      }),
    );
  });

  it.each([
    {
      compares: false,
      optionalDirectories: [],
      title: "no project is affected",
    },
    {
      compares: true,
      optionalDirectories: ["."],
      title: "neither side traces what may be",
    },
  ])(
    "delivers nothing when $title",
    async ({ compares, optionalDirectories }) => {
      const output = captureOutput();
      affectedProjectsService.list.mockResolvedValue({
        base: "main",
        directories: [],
        optionalDirectories,
      });
      branchComparisonService.compareReferences.mockRejectedValue(
        new NothingComparedError(),
      );

      await expect(
        service.runExecutor({
          context,
          options: { configuration: CONFIGURATION },
        }),
      ).resolves.toStrictEqual({ success: true });

      expect(output.stdout()).toBe("No affected projects to compare.\n");
      expect(
        comparisonDeliveryService.deliverNothing,
      ).toHaveBeenCalledExactlyOnceWith({
        maximumCharacters: undefined,
        output: undefined,
      });
      expect(branchComparisonService.compareReferences).toHaveBeenCalledTimes(
        compares ? 1 : 0,
      );
    },
  );

  it.each([
    { error: new NothingComparedError(), projectDirectory: "packages/alpha" },
    { error: new Error("unreadable"), projectDirectory: undefined },
  ])(
    "fails when comparing $projectDirectory ends in $error.name",
    async ({ error, projectDirectory }) => {
      affectedProjectsService.list.mockResolvedValue({
        base: "main",
        directories: ["packages/alpha"],
        optionalDirectories: [],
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
