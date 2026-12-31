import path from "node:path";

import { ConfigurationModule, ConfigurationService } from "@callidescope/input";
import { beforeAll, describe, expect, it } from "vitest";

import { createFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { WorkspaceModule } from "../../workspace.module";

import { TracedProjectsService } from "./traced-projects.service";

import type { TracedProjects } from "./traced-projects.types";
import type { CallidescopeConfiguration } from "@callidescope/interface";

describe(TracedProjectsService, () => {
  let configurationService: ConfigurationService;
  let service: TracedProjectsService;

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      TracedProjectsService,
      {
        imports: [ConfigurationModule, WorkspaceModule],
      },
    );

    service = instance;
    configurationService = await module.resolve(ConfigurationService);
  });

  /** The arguments of a run over a workspace of these files. */
  function argumentsFor(
    files: readonly string[],
    configuration: CallidescopeConfiguration = {},
  ): Parameters<TracedProjectsService["select"]>[0] {
    const workspaceRoot = createFileTree(
      Object.fromEntries(files.map((file) => [file, "{}"])),
      {
        label: "callidescope-traced-projects",
      },
    );

    return {
      configuration: configurationService.resolveConfiguration({
        projectConfigurationPath: "callidescope.config.json",
        projectTsconfigPath: "tsconfig.json",
        ...configuration,
      }),
      configurationPath: path.join(workspaceRoot, "workspace.config.json"),
      directories: [],
      workspaceRoot,
    };
  }

  /** The names a run starts from. */
  function names({ startingProjects }: TracedProjects): string[] {
    return startingProjects.map((project) => project.name);
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TracedProjectsService, {
      imports: [ConfigurationModule, WorkspaceModule],
    });

    expect(instance).toBeInstanceOf(TracedProjectsService);
  });

  it.each([
    ["alone, though it has no configuration", ["tsconfig.json"], ["."]],
    [
      "above another project, with a configuration of its own",
      ["tsconfig.json", "callidescope.config.json", "packages/a/tsconfig.json"],
      [".", "packages/a"],
    ],
    [
      "above another project, without one",
      ["tsconfig.json", "packages/a/tsconfig.json"],
      ["packages/a"],
    ],
    [
      "above an excluded project alone",
      ["tsconfig.json", "fixtures/a/tsconfig.json"],
      ["."],
    ],
  ])("judges a root %s", (_case, files, expected) => {
    const args = argumentsFor(files, { exclude: ["fixtures/**"] });

    expect(names(service.select(args))).toStrictEqual(expected);
    expect(service.tracesRoot(args)).toBe(expected.includes("."));
  });

  it("does not take the run's own file for the root's configuration", () => {
    const args = argumentsFor([
      "callidescope.config.json",
      "packages/a/tsconfig.json",
      "tsconfig.json",
    ]);

    expect(
      service.tracesRoot({
        ...args,
        configurationPath: path.join(
          args.workspaceRoot,
          "callidescope.config.json",
        ),
      }),
    ).toBe(false);
  });

  it("traces a root it is pointed at", () => {
    const args = argumentsFor(["tsconfig.json", "packages/a/tsconfig.json"]);
    const found = service.select({ ...args, directories: ["."] });

    expect(names(found)).toStrictEqual(["."]);
    expect(found.isRootLeftOut).toBe(false);
  });

  it("starts from no excluded project, and still lists it", () => {
    const found = service.select(
      argumentsFor(["packages/a/tsconfig.json", "packages/b/tsconfig.json"], {
        exclude: ["packages/b/**"],
      }),
    );

    expect(names(found)).toStrictEqual(["packages/a"]);
    expect(
      found.workspaceProjects.map((project) => [
        project.name,
        project.isExcluded,
      ]),
    ).toStrictEqual([
      ["packages/a", false],
      ["packages/b", true],
    ]);
  });

  it("finds a project in every folder a configuration does not exclude", () => {
    const files = [
      ".hidden/a/tsconfig.json",
      "node_modules/b/tsconfig.json",
      "packages/dist/tsconfig.json",
      "packages/output/tsconfig.json",
    ];

    expect(names(service.select(argumentsFor(files)))).toStrictEqual([
      "packages/output",
    ]);
    expect(
      names(
        service.select(
          argumentsFor(files, {
            defaultExclude: [],
          }),
        ),
      ),
    ).toStrictEqual([".hidden/a", "packages/dist", "packages/output"]);
  });

  it("applies an exclusion below a hidden folder too", () => {
    const files = [".tools/dist/tsconfig.json", "packages/a/tsconfig.json"];

    expect(
      names(
        service.select(argumentsFor(files, { defaultExclude: ["**/dist/**"] })),
      ),
    ).toStrictEqual(["packages/a"]);
  });

  it.each([
    [".", true],
    ["packages/a", true],
    [".hidden/a", false],
    ["packages/a/.storybook", false],
    ["node_modules/a", false],
  ])("says whether a search enters %s: %s", (root, expected) => {
    const { configuration } = argumentsFor([]);

    expect(service.searchesFolder({ configuration, folder: root })).toBe(
      expected,
    );
  });

  it.each([
    ["above another project", ["tsconfig.json", "a/tsconfig.json"], true],
    ["alone", ["tsconfig.json"], false],
    ["without a program", ["a/tsconfig.json"], false],
    [
      "the configuration excludes",
      ["tsconfig.json", "a/tsconfig.json"],
      false,
      { exclude: ["tsconfig.json"] },
    ],
  ])(
    "says whether a root %s is left out",
    (_case, files, expected, configuration: CallidescopeConfiguration = {}) => {
      expect(
        service.select(argumentsFor(files, configuration)).isRootLeftOut,
      ).toBe(expected);
    },
  );
});
