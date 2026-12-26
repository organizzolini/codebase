import { ConfigurationModule } from "@codependix/input";
import { beforeAll, describe, expect, it } from "vitest";

import { useTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { TargetsService } from "./targets.service";

import type { BuildTargetsArguments } from "../../plugin.types";

/** A project whose graphs share one markdown file, and write one JSON. */
const PROJECT_CONFIGURATION = {
  fileImports: {
    json: { path: "documentation/imports.json" },
    markdown: { path: "documentation/codependix.md" },
    target: "both",
  },
  nestjsModules: {
    json: { path: "documentation/unwritten.json" },
    markdown: { path: "documentation/codependix.md" },
    target: "markdown",
  },
  nxProjects: {
    markdown: { path: "documentation/unwritten.md" },
    target: "none",
  },
};

describe(TargetsService, () => {
  const fixtureRoot = useTemporaryDirectory("codependix-targets");
  let service: TargetsService;
  let workspaceRoot: string;

  /** The arguments for one project of the fixture. */
  const argumentsFor = (projectRoot: string): BuildTargetsArguments => ({
    cacheInputs: [],
    isWorkspace: false,
    pluginOptions: {
      compareTargetName: "codependix-compare",
      configurationPath: "configuration/codependix.config.json",
      measureTargetName: "codependix-measure",
      projectConfigurationPath: "codependix.config.json",
      projectTsconfigPath: "tsconfig.json",
    },
    projectRoot,
    workspaceRoot,
  });

  beforeAll(async () => {
    workspaceRoot = fixtureRoot();
    writeFileTree(workspaceRoot, {
      "packages/alpha/codependix.config.json": JSON.stringify(
        PROJECT_CONFIGURATION,
      ),
      "packages/broken/codependix.config.json": "{",
    });
    ({ instance: service } = await buildTestingModule(TargetsService, {
      imports: [ConfigurationModule],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TargetsService, {
      imports: [ConfigurationModule],
    });

    expect(instance).toBeInstanceOf(TargetsService);
  });

  it("declares each file a project's write touches, once, as an output of its own", async () => {
    expect.hasAssertions();

    const targets = await service.buildTargets(argumentsFor("packages/alpha"));

    expect(targets["codependix-measure"]).toMatchObject({
      configurations: {
        check: {},
        write: {
          graphFile1: "packages/alpha/documentation/codependix.md",
          graphFile2: "packages/alpha/documentation/imports.json",
          write: true,
        },
      },
      outputs: ["{options.graphFile1}", "{options.graphFile2}"],
    });
  });

  it.each(["packages/broken", "packages/unconfigured"])(
    "declares no output for %s, whose configuration cannot be read",
    async (projectRoot) => {
      expect.hasAssertions();

      const targets = await service.buildTargets(argumentsFor(projectRoot));

      expect(targets["codependix-measure"]?.outputs).toStrictEqual([]);
    },
  );
});
