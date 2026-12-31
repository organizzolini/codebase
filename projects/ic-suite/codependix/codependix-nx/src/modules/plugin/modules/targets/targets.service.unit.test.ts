import { ConfigurationModule } from "@codependix/input";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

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
  const warn = vi.fn<(message: string) => void>();

  /** The arguments for one project of the fixture. */
  const argumentsFor = (projectRoot: string): BuildTargetsArguments => ({
    cacheInputs: [],
    configurations: { inputs: [], isTracked: true },
    isWorkspace: false,
    logger: { warn },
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

  beforeEach(() => {
    warn.mockClear();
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

  it("says which project's configuration it cannot read, declaring no output", async () => {
    expect.hasAssertions();

    const targets = await service.buildTargets(argumentsFor("packages/broken"));

    expect(targets["codependix-measure"]?.outputs).toStrictEqual([]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringMatching(/packages\/broken.*could not be read.*: ./s),
    );
  });

  it("says nothing of a project with no configuration", async () => {
    expect.hasAssertions();

    const targets = await service.buildTargets(
      argumentsFor("packages/unconfigured"),
    );

    expect(targets["codependix-measure"]?.outputs).toStrictEqual([]);
    expect(warn).not.toHaveBeenCalled();
  });
});
