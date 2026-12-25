import { ConfigurationService } from "@callidescope/input";
import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReportOutputsService } from "./report-outputs.service";

import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

const CONFIGURATION = createMock<ResolvedCallidescopeConfiguration>({
  write: {
    json: undefined,
    markdown: { path: "documentation/callidescope.md" },
    mermaid: { path: "diagram.md" },
  },
});

describe(ReportOutputsService, () => {
  /** The service, over a configuration layer that loads `CONFIGURATION`. */
  async function build(): Promise<
    Awaited<ReturnType<typeof buildTestingModule<ReportOutputsService>>>
  > {
    const built = await buildTestingModule(ReportOutputsService, {
      mocks: [ConfigurationService],
    });
    built.mock(ConfigurationService).loadConfigurationFile.mockResolvedValue({
      authored: {},
      configuration: CONFIGURATION,
      path: "/workspace/callidescope.config.ts",
    });

    return built;
  }

  const project = {
    projectConfigurationPath: "callidescope.config.ts",
    projectRoot: "packages/alpha",
    workspaceRoot: "/workspace",
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReportOutputsService, {
      mocks: [ConfigurationService],
    });

    expect(instance).toBeInstanceOf(ReportOutputsService);
  });

  it("names each declared destination under the folder it is relative to", async () => {
    const built = await build();

    await expect(
      built.instance.readProjectReports(project),
    ).resolves.toStrictEqual([
      "packages/alpha/documentation/callidescope.md",
      "packages/alpha/diagram.md",
    ]);
    expect(
      built.mock(ConfigurationService).loadConfigurationFile,
    ).toHaveBeenCalledWith({
      configurationPath: "/workspace/packages/alpha/callidescope.config.ts",
    });
  });

  it("collects each project's reports, and the workspace's with them", async () => {
    const built = await build();

    const collected = await built.instance.collectReports({
      configuration: CONFIGURATION,
      projectConfigurationPath: project.projectConfigurationPath,
      projects: [
        {
          holdsProgram: true,
          isCovered: true,
          isWorkspace: false,
          root: "packages/alpha",
        },
      ],
      workspaceRoot: project.workspaceRoot,
    });

    expect([...collected.byRoot.keys()]).toStrictEqual(["packages/alpha"]);
    expect(collected.workspace).toStrictEqual([
      "diagram.md",
      "documentation/callidescope.md",
      "packages/alpha/diagram.md",
      "packages/alpha/documentation/callidescope.md",
    ]);
  });

  it("names none for a configuration that cannot load", async () => {
    const built = await build();
    built
      .mock(ConfigurationService)
      .loadConfigurationFile.mockRejectedValue(new Error("Cannot find module"));

    await expect(
      built.instance.readProjectReports(project),
    ).resolves.toStrictEqual([]);
  });
});
