import { InputsModule } from "@codometer/core";
import { ConfigurationModule } from "@codometer/input";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { ExecutionService, TaskOutputsService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../testing/fake-workspace";

import { WeighedFilesService } from "./weighed-files.service";

import type { FakeWorkspace } from "../../../testing/fake-workspace";
import type { TestingModuleOptions } from "@codebase/testing/nestjs";

/** What the WeighedFilesService is built with. */
const DEPENDENCIES = {
  imports: [ConfigurationModule, InputsModule],
  providers: [ExecutionService, TaskOutputsService],
} satisfies TestingModuleOptions;

describe(WeighedFilesService, () => {
  let service: WeighedFilesService;
  let workspace: FakeWorkspace | undefined;

  /** Checks `packages/app`, which weighs `include`, after tasks writing `outputs`. */
  async function check(
    include: string | undefined,
    outputs: string[] = [],
    files: Record<string, string> = {},
  ): Promise<void> {
    workspace = createFakeWorkspace({
      ".gitignore": "out/\ndist/\nreport.json\n",
      "packages/app/codometer.config.json": JSON.stringify({
        format: "json",
        inputs:
          include === undefined
            ? []
            : [{ analyses: ["size"], include: [include], name: "Out" }],
        outputs: [{ path: "report.json", type: "json" }],
      }),
      ...files,
    });

    await service.checkBuilt({
      configurationPath: `${workspace.root}/packages/app/codometer.config.json`,
      outputs,
      projectRoot: "packages/app",
      workspaceRoot: workspace.root,
    });
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      WeighedFilesService,
      DEPENDENCIES,
    ));
  });

  afterEach(() => {
    workspace?.remove();
    workspace = undefined;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      WeighedFilesService,
      DEPENDENCIES,
    );

    expect(instance).toBeInstanceOf(WeighedFilesService);
  });

  it.each<[string, string | undefined, string[], Record<string, string>]>([
    ["nothing", undefined, [], {}],
    [
      "a build's folder",
      "out/**",
      ["packages/app/out"],
      { "packages/app/out/a.js": "1" },
    ],
    [
      "what a build's own glob names",
      "out/**",
      ["packages/app/out/**/*.js"],
      { "packages/app/out/a.js": "1" },
    ],
    [
      "a folder a build's own glob names",
      "out/**",
      ["packages/app/o*"],
      { "packages/app/out/a.js": "1" },
    ],
    ["a build that wrote nothing", "out/**/*.css", ["packages/app/out"], {}],
    ["files git holds", "src/**", [], { "packages/app/src/a.js": "1" }],
    [
      "no report of its own",
      "*.json",
      [],
      { "packages/app/a.json": "1", "packages/app/report.json": "1" },
    ],
  ])("passes a project weighing %s", async (_case, include, outputs, files) => {
    await expect(check(include, outputs, files)).resolves.toBeUndefined();
  });

  it("passes an input that weighs nothing, whatever its files", async () => {
    const inputs = ["src/**/*.sql", "out/**"].map((include) => ({
      analyses: ["language"],
      include: [include],
      name: include,
    }));

    await expect(
      check(undefined, [], {
        "packages/app/codometer.config.json": JSON.stringify({
          format: "json",
          inputs,
        }),
        "packages/app/out/a.js": "1",
      }),
    ).resolves.toBeUndefined();
  });

  it.each<[string, string, string[], Record<string, string>, string]>([
    [
      "what no task wrote",
      "out/**",
      [],
      { "packages/app/out/a.js": "1" },
      "packages/app/out/a.js",
    ],
    [
      "what another folder's build did not write",
      "out/**",
      ["packages/app/dist"],
      { "packages/app/out/a.js": "1" },
      "packages/app/out/a.js",
    ],
    ["what is not there", "out/**", [], {}, "packages/app/out/**"],
  ])(
    "refuses a project weighing %s",
    async (_case, include, outputs, files, named) => {
      await expect(check(include, outputs, files)).rejects.toThrow(
        `The "Out" input weighs ${named}, which no target this one waits for writes`,
      );
      await expect(check(include, outputs, files)).rejects.toThrow(
        "buildTargetName",
      );
    },
  );
});
