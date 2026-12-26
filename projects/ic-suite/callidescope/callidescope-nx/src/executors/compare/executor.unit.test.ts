import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutput } from "@codebase/testing";

import { OptionsService } from "../../modules/options/options.service";

import compareExecutor from "./executor";

import type { AffectedProjectsService } from "../../modules/affected-projects/affected-projects.service";
import type { BranchComparisonService } from "@callidescope/core";
import type { ConfigurationService } from "@callidescope/input";
import type { ComparisonReportService } from "@callidescope/output";
import type { ComparisonDeliveryService } from "@codebase/processes";
import type { CapturedOutput } from "@codebase/testing";
import type { ExecutorContext } from "@nx/devkit";

const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

const affectedProjectsService = createMock<AffectedProjectsService>();
const branchComparisonService = createMock<BranchComparisonService>();
const comparisonDeliveryService = createMock<ComparisonDeliveryService>();
const comparisonReportService = createMock<ComparisonReportService>();

vi.mock("../../plugin-context.utilities", () => ({
  resolveAffectedProjectsService: async (): Promise<AffectedProjectsService> =>
    await Promise.resolve(affectedProjectsService),
  resolveBranchComparisonService: async (): Promise<BranchComparisonService> =>
    await Promise.resolve(branchComparisonService),
  resolveComparisonDeliveryService:
    async (): Promise<ComparisonDeliveryService> =>
      await Promise.resolve(comparisonDeliveryService),
  resolveComparisonReportService: async (): Promise<ComparisonReportService> =>
    await Promise.resolve(comparisonReportService),
  resolveOptionsService: async (): Promise<OptionsService> =>
    await Promise.resolve(
      new OptionsService(
        createMock<ConfigurationService>({
          requireConfigurationPath: (file: string | undefined): string =>
            file ?? "",
        }),
      ),
    ),
}));

const CONTEXT = createMock<ExecutorContext>({
  root: "/workspace",
  targetName: "callidescope-compare",
});

const DESTINATION = { maximumCharacters: 500, output: undefined };

describe(compareExecutor, () => {
  let output: CapturedOutput;

  beforeEach(() => {
    vi.clearAllMocks();
    output = captureOutput();
    comparisonDeliveryService.readDestination.mockReturnValue(DESTINATION);
    comparisonReportService.render.mockReturnValue("**Call stacks**");
    affectedProjectsService.list.mockResolvedValue({
      base: "origin/main",
      directories: ["packages/alpha", "packages/beta"],
    });
  });

  it("compares the project its target belongs to, alone", async () => {
    const options = {
      base: 1_234_567,
      configuration: CONFIGURATION_PATH,
      head: 7_654_321,
      maximumCharacters: "500",
      projectDirectory: "packages/alpha",
    };

    await expect(compareExecutor(options, CONTEXT)).resolves.toStrictEqual({
      success: true,
    });
    expect(comparisonDeliveryService.readDestination).toHaveBeenCalledWith(
      options,
    );
    expect(branchComparisonService.compareReferences).toHaveBeenCalledWith({
      base: "1234567",
      configurationPath: CONFIGURATION_PATH,
      directories: ["packages/alpha"],
      head: "7654321",
      workingDirectory: "/workspace",
    });
    expect(comparisonReportService.render).toHaveBeenCalledWith(
      expect.objectContaining({ maximumCharacters: 500 }),
    );
    expect(comparisonDeliveryService.deliver).toHaveBeenCalledWith({
      destination: DESTINATION,
      markdown: "**Call stacks**",
      nothingChanged: "No call stacks changed.\n",
    });
    expect(affectedProjectsService.list).not.toHaveBeenCalled();
  });

  it("compares every affected project at once, from the base it resolved", async () => {
    await compareExecutor({ configuration: CONFIGURATION_PATH }, CONTEXT);

    expect(affectedProjectsService.list).toHaveBeenCalledWith({
      base: undefined,
      configurationPath: CONFIGURATION_PATH,
      head: undefined,
      target: "callidescope-compare",
      workspaceRoot: "/workspace",
    });
    expect(branchComparisonService.compareReferences).toHaveBeenCalledWith(
      expect.objectContaining({
        base: "origin/main",
        directories: ["packages/alpha", "packages/beta"],
      }),
    );
  });

  it("says when no project is affected, and compares nothing", async () => {
    affectedProjectsService.list.mockResolvedValue({
      base: "main",
      directories: [],
    });

    await expect(
      compareExecutor({ configuration: CONFIGURATION_PATH }, CONTEXT),
    ).resolves.toStrictEqual({ success: true });
    expect(output.stdout()).toBe("No affected projects to compare.\n");
    expect(comparisonDeliveryService.deliverNothing).toHaveBeenCalledWith(
      DESTINATION,
    );
    expect(branchComparisonService.compareReferences).not.toHaveBeenCalled();
  });
});
