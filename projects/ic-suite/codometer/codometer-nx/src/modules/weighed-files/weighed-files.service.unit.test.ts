import { InputsModule } from "@codometer/core";
import { ConfigurationModule } from "@codometer/input";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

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
    vi.restoreAllMocks();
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

  /** Checks a project that counts, but sizes nothing, in `include`. */
  async function checkCounted(include: string): Promise<void> {
    const input = { analyses: ["language"], include: [include], name: "Out" };

    await check(undefined, [], {
      "packages/app/codometer.config.json": JSON.stringify({
        format: "json",
        inputs: [input],
      }),
      "packages/app/out/a.js": "1",
    });
  }

  it("passes an input that sizes nothing and matches no file", async () => {
    await expect(checkCounted("src/**/*.sql")).resolves.toBeUndefined();
  });

  it("refuses an input that sizes nothing and counts what no task wrote", async () => {
    await expect(checkCounted("out/**")).rejects.toThrow(
      'The "Out" input measures packages/app/out/a.js, which no target this one waits for writes',
    );
  });

  it("tells an input reaching an ignored folder to leave it out, which passes", async () => {
    /** Checks a project counting every script, some of them installed. */
    const checkScripts = async (exclude: string[]): Promise<void> => {
      await check(undefined, [], {
        ".gitignore": "node_modules/\n",
        "packages/app/codometer.config.json": JSON.stringify({
          format: "json",
          inputs: [
            {
              analyses: ["language"],
              exclude,
              include: ["**/*.ts"],
              name: "Scripts",
            },
          ],
        }),
        "packages/app/node_modules/installed/index.ts": "1",
        "packages/app/src/index.ts": "1",
      });
    };

    await expect(checkScripts([])).rejects.toThrow(
      /The "Scripts" input measures packages\/app\/node_modules\/installed\/index\.ts, .* If a target builds it, name that target in `buildTargetName`, .* If the input should not hold it, .* narrow the input's `include` or add an `exclude`\./u,
    );
    await expect(checkScripts(["node_modules/**"])).resolves.toBeUndefined();
  });

  it("says why nothing tells source from a build outside a repository", async () => {
    workspace = createFakeWorkspace({
      "packages/app/codometer.config.json": JSON.stringify({
        format: "json",
        inputs: [{ analyses: ["size"], include: ["src/**"], name: "Source" }],
      }),
      "packages/app/src/a.js": "1",
    });
    vi.spyOn(TaskOutputsService.prototype, "listIgnored").mockReturnValue({
      files: new Set(["packages/app/src/a.js"]),
      problem: "fatal: not a git repository",
    });

    await expect(
      service.checkBuilt({
        configurationPath: `${workspace.root}/packages/app/codometer.config.json`,
        outputs: [],
        projectRoot: "packages/app",
        workspaceRoot: workspace.root,
      }),
    ).rejects.toThrow(
      "git could not say whether it is source: fatal: not a git repository",
    );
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
        `The "Out" input measures ${named}, which no target this one waits for writes`,
      );
      await expect(check(include, outputs, files)).rejects.toThrow(
        "buildTargetName",
      );
    },
  );
});
