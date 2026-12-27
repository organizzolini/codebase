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

  it("caches a project's measure, and both lookups", async () => {
    const { instance } = await buildTestingModule(TargetsService);
    const service: TargetsService = instance;

    const targets = service.buildCallStackTargets({
      pluginOptions: OPTIONS,
      project: {
        checksWorkspace: false,
        holdsProgram: true,
        isCovered: true,
        isWorkspace: false,
        root: "packages/alpha",
      },
      reports: {},
    });

    expect(targets["measure"]?.cache).toBe(true);
    expect(targets["measure"]?.outputs).toStrictEqual([]);
    expect(Object.keys(service.buildLookupTargets(OPTIONS))).toStrictEqual([
      "breadth",
      "depth",
    ]);
  });
});
