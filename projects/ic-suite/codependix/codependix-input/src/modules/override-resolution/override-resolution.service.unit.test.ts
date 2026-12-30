import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OverrideResolutionService } from "./override-resolution.service";

import type { ResolvedCodependixConfiguration } from "../configuration/configuration.types";

/** A resolved configuration with the defaults these tests assume. */
function buildResolved(): ResolvedCodependixConfiguration {
  return {
    boundaries: {
      fileImports: { python: [], typescript: [] },
      nestjsModules: [],
      nxProjects: [],
    },
    description: "The graphs, by codependix.",
    exclude: [],
    include: ["packages/**"],
    nestjsRootModules: {},
    nestjsSourceFolder: undefined,
    projectConfigurationPath: "codependix.config.ts",
    projectDetection: "contents",
    projectGraph: undefined,
    projectTsconfigPath: "tsconfig.json",
    selection: { dependencies: true, projects: [], tags: [] },
    workspace: {},
  };
}

describe(OverrideResolutionService, () => {
  let service: OverrideResolutionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      OverrideResolutionService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(OverrideResolutionService);

    expect(instance).toBeInstanceOf(OverrideResolutionService);
  });

  it("leaves the resolved configuration untouched when no overrides are given", () => {
    const resolved = buildResolved();

    const applied = service.applyOverrides({
      authored: {
        include: ["packages/**"],
        projectConfigurationPath: "codependix.config.ts",
        projectTsconfigPath: "tsconfig.json",
      },
      overrides: undefined,
      resolved,
    });

    expect(applied).toBe(resolved);
  });

  it("overrides include when the author declared it", () => {
    const applied = service.applyOverrides({
      authored: {
        include: ["packages/**"],
        projectConfigurationPath: "codependix.config.ts",
        projectTsconfigPath: "tsconfig.json",
      },
      overrides: { include: ["applications/**"] },
      resolved: buildResolved(),
    });

    expect(applied.include).toStrictEqual(["applications/**"]);
  });

  it("overrides exclude when the author declared it", () => {
    const applied = service.applyOverrides({
      authored: {
        description: "The graphs, by codependix.",
        exclude: ["scratch-*"],
        include: ["packages/**"],
        projectConfigurationPath: "codependix.config.ts",
        projectTsconfigPath: "tsconfig.json",
      },
      overrides: { exclude: ["fixtures-*"] },
      resolved: { ...buildResolved(), exclude: ["scratch-*"] },
    });

    expect(applied.exclude).toStrictEqual(["fixtures-*"]);
  });

  it("refuses to override include the author never declared", () => {
    expect(() =>
      service.applyOverrides({
        authored: {
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "tsconfig.json",
        },
        overrides: { include: ["applications/**"] },
        resolved: buildResolved(),
      }),
    ).toThrow(
      "--include overrides a value the configuration does not declare. Add `include` to the configuration this run reads, then use --include to change it.",
    );
  });

  it("refuses to override exclude the author never declared", () => {
    expect(() =>
      service.applyOverrides({
        authored: {
          include: ["packages/**"],
          projectConfigurationPath: "codependix.config.ts",
          projectTsconfigPath: "tsconfig.json",
        },
        overrides: { exclude: ["fixtures-*"] },
        resolved: buildResolved(),
      }),
    ).toThrow(
      "--exclude overrides a value the configuration does not declare. Add `exclude` to the configuration this run reads, then use --exclude to change it.",
    );
  });

  it("ignores an empty override list, the same as an absent one", () => {
    const applied = service.applyOverrides({
      authored: {
        projectConfigurationPath: "codependix.config.ts",
        projectTsconfigPath: "tsconfig.json",
      },
      overrides: { include: [] },
      resolved: buildResolved(),
    });

    expect(applied.include).toStrictEqual(["packages/**"]);
  });
});
