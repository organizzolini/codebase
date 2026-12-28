import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "../../../options/options.service";
import { HashedFilesService } from "../hashed-files/hashed-files.service";
import { WrittenFilesService } from "../written-files/written-files.service";

import { TargetsService } from "./targets.service";

import type { InferredTarget } from "../../plugin.types";
import type {
  WrittenFile,
  WrittenFiles,
} from "../written-files/written-files.types";
import type { BuildTargetsArguments } from "./targets.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

const REPORT: WrittenFile = {
  output: { output: "{projectRoot}/report.json", path: "app/report.json" },
};

const README: WrittenFile = {
  output: { output: "{projectRoot}/README.md", path: "app/README.md" },
};

/** What a project writing both files writes. */
const BOTH: WrittenFiles = {
  isRestorable: true,
  json: REPORT,
  markdown: README,
  projectRoot: "app",
};

describe(TargetsService, () => {
  let service: TargetsService;
  let hashedFilesService: DeepMocked<HashedFilesService>;
  let writtenFilesService: DeepMocked<WrittenFilesService>;

  /** The measure targets of `app`, which writes `files`. */
  async function build(
    files: Partial<WrittenFiles> = {},
    options: Record<string, unknown> = {},
    args: Partial<BuildTargetsArguments> = {},
  ): Promise<{
    measure: InferredTarget | undefined;
    measureBuild: InferredTarget | undefined;
  }> {
    writtenFilesService.list.mockResolvedValue([{ ...BOTH, ...files }]);
    const targets = await service.buildTargets({
      namedInputs: { production: ["default"] },
      pluginOptions: new OptionsService().resolvePluginOptions({
        projectConfigurationPath: "codometer.config.ts",
        ...options,
      }),
      projectRoots: ["app"],
      workspaceRoot: "/workspace",
      ...args,
    });

    return {
      measure: targets.get("app")?.["codometer-measure"],
      measureBuild: targets.get("app")?.["codometer-measure-build"],
    };
  }

  beforeEach(async () => {
    hashedFilesService = createMock<HashedFilesService>();
    hashedFilesService.isHashed.mockReturnValue(true);
    writtenFilesService = createMock<WrittenFilesService>();
    ({ instance: service } = await buildTestingModule(TargetsService, {
      providers: [
        { provide: HashedFilesService, useValue: hashedFilesService },
        { provide: WrittenFilesService, useValue: writtenFilesService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TargetsService, {
      mocks: [HashedFilesService, WrittenFilesService],
    });

    expect(instance).toBeInstanceOf(TargetsService);
  });

  it("builds a source-only measure target that checks, needs no build and writes nothing", async () => {
    const { measure } = await build();

    expect(measure).toStrictEqual({
      cache: true,
      configurations: { check: {} },
      defaultConfiguration: "check",
      executor: "@codometer/nx:measure",
      inputs: ["default"],
      options: { check: "limits", config: "codometer.config.ts" },
      outputs: [],
    });
  });

  it("builds a build measure target that alone waits for the build, and restores the files the project names", async () => {
    const { measureBuild } = await build();

    expect(measureBuild).toStrictEqual({
      cache: true,
      configurations: {
        check: { check: "weigh" },
        write: { outputMarkdown: true },
      },
      defaultConfiguration: "check",
      dependsOn: ["build"],
      executor: "@codometer/nx:measure",
      inputs: ["production", "^production", "!{projectRoot}/report.json"],
      options: { config: "codometer.config.ts", outputJson: true },
      outputs: ["{projectRoot}/report.json", "{projectRoot}/README.md"],
    });
  });

  it("waits for the build target a registration names", async () => {
    const { measureBuild } = await build({}, { buildTargetName: "compile" });

    expect(measureBuild?.dependsOn).toStrictEqual(["compile"]);
  });

  it.each([
    ["every file, in a workspace with no production input", {}, {}, "default"],
    ["the input a registration names", { sourceInput: "source" }, {}, "source"],
  ])("hashes %s", async (_case, options, namedInputs, expected) => {
    const { measureBuild } = await build({}, options, { namedInputs });

    expect(measureBuild?.inputs?.slice(0, 2)).toStrictEqual([
      expected,
      `^${expected}`,
    ]);
  });

  it("hashes markdown its other inputs leave out", async () => {
    hashedFilesService.isHashed.mockReturnValue(false);

    const { measureBuild } = await build({}, { inputs: ["extra"] });

    expect(measureBuild?.inputs).toStrictEqual([
      "production",
      "^production",
      "!{projectRoot}/report.json",
      "extra",
      "{workspaceRoot}/app/README.md",
    ]);
  });

  it("excludes no report kept outside the project, which it never hashes", async () => {
    const { measureBuild } = await build({
      json: {
        output: { output: "{workspaceRoot}/reports/a.json", path: "" },
      },
    });

    expect(measureBuild?.inputs).toStrictEqual(["production", "^production"]);
    expect(measureBuild?.outputs?.[0]).toBe("{workspaceRoot}/reports/a.json");
  });

  it("caches nothing that cannot be restored", async () => {
    const { measureBuild } = await build({
      isRestorable: false,
      markdown: { output: undefined },
    });

    expect(measureBuild).toMatchObject({
      cache: false,
      configurations: { write: { outputMarkdown: true } },
      outputs: ["{projectRoot}/report.json"],
    });
  });

  it.each([
    [
      "only a report",
      { markdown: undefined },
      { check: { check: "weigh" }, write: {} },
      { config: "codometer.config.ts", outputJson: true },
    ],
    [
      "only markdown",
      { json: undefined },
      { check: { check: "weigh" }, write: { outputMarkdown: true } },
      { config: "codometer.config.ts" },
    ],
    [
      "nothing",
      { json: undefined, markdown: undefined },
      { check: { check: "weigh" } },
      { config: "codometer.config.ts" },
    ],
  ])(
    "asks for no file a project configuring %s lacks",
    async (_case, files, configurations, options) => {
      const { measureBuild } = await build(files);

      expect(measureBuild?.configurations).toStrictEqual(configurations);
      expect(measureBuild?.options).toStrictEqual(options);
    },
  );
});
