import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { TargetsService } from "./targets.service";

import type { CallidescopePluginOptions } from "../../../options/options.types";

const OPTIONS: CallidescopePluginOptions = {
  breadthTargetName: "breadth",
  compareTargetName: "compare",
  configurationPath: "configuration/callidescope.config.ts",
  depthTargetName: "depth",
  inputs: [],
  measureTargetName: "measure",
  projectConfigurationPath: "callidescope.config.ts",
  projectTsconfigPath: "tsconfig.json",
  sourceInput: "source",
};

describe(TargetsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TargetsService);

    expect(instance).toBeInstanceOf(TargetsService);
  });

  it("hashes through git what write alone reads", async () => {
    const { instance } = await buildTestingModule(TargetsService);
    const service: TargetsService = instance;

    const targets = service.buildCallStackTargets({
      pluginOptions: OPTIONS,
      project: {
        holdsProgram: true,
        isCovered: true,
        isWorkspace: false,
        root: "packages/alpha",
      },
      reports: ["packages/alpha/report.md"],
      workspaceGlobs: ["*.ts"],
    });

    expect(targets["measure"]?.inputs?.at(-1)).toStrictEqual({
      runtime: expect.stringContaining('"packages/alpha/report.md"') as string,
    });
    expect(Object.keys(service.buildLookupTargets(OPTIONS))).toStrictEqual([
      "breadth",
      "depth",
    ]);
  });
});
