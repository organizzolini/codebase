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

/** What the project's targets read their limits from. */
const TRACKED = {
  inputs: ["{workspaceRoot}/shared/limits.ts"],
  isTracked: true,
};

describe(TargetsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TargetsService);

    expect(instance).toBeInstanceOf(TargetsService);
  });

  it.each([
    ["caches", TRACKED],
    ["leaves uncached", { ...TRACKED, isTracked: false }],
  ])(
    "%s a project's measure and both lookups",
    async (_case, configurations) => {
      const { instance } = await buildTestingModule(TargetsService);
      const service: TargetsService = instance;

      const targets = service.buildCallStackTargets({
        configurations,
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

      expect(targets["compare"]?.inputs).toStrictEqual([
        "default",
        "^default",
        ...TRACKED.inputs,
      ]);
      expect(targets["measure"]?.cache).toBe(configurations.isTracked);
      expect(targets["measure"]?.outputs).toStrictEqual([]);

      const lookups = service.buildLookupTargets(OPTIONS, configurations);

      expect(Object.keys(lookups)).toStrictEqual(["breadth", "depth"]);

      for (const { cache, inputs } of Object.values(lookups)) {
        expect(cache).toBe(configurations.isTracked);
        expect(inputs).toContain("{workspaceRoot}/shared/limits.ts");
      }
    },
  );
});
