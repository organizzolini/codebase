import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "../../../options/options.service";
import { WeighedFilesModule } from "../../../weighed-files/weighed-files.module";
import { HashedFilesService } from "../hashed-files/hashed-files.service";
import { MeasurementFilesService } from "../measurement-files/measurement-files.service";

import { WeighedInputsService } from "./modules/weighed-inputs/weighed-inputs.service";
import { TargetsService } from "./targets.service";

import type { PluginInput } from "../../../options/options.types";
import type { InferredTarget } from "../../plugin.types";
import type {
  MeasurementFiles,
  WrittenFile,
} from "../measurement-files/measurement-files.types";
import type { BuildTargetsArguments } from "./targets.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

const REPORT: WrittenFile = {
  output: { output: "{projectRoot}/report.json", path: "app/report.json" },
};

const README: WrittenFile = {
  output: { output: "{projectRoot}/README.md", path: "app/README.md" },
};

/** A project weighing its build and writing both files. */
const BOTH: MeasurementFiles = {
  isRestorable: true,
  isTracked: true,
  json: REPORT,
  markdown: README,
  projectRoot: "app",
  sources: ["app/codometer.config.ts"],
  weighed: ["dist/app/**"],
};

/** What hashes the files of a build before this one. */
const built = (glob: string): PluginInput => ({
  dependentTasksOutputFiles: glob,
  transitive: true,
});

describe(TargetsService, () => {
  let service: TargetsService;
  let hashedFilesService: DeepMocked<HashedFilesService>;
  let measurementFilesService: DeepMocked<MeasurementFilesService>;

  /** The measure targets of `app`, which writes `files`. */
  async function build(
    files: Partial<MeasurementFiles> = {},
    options: Record<string, unknown> = {},
    args: Partial<BuildTargetsArguments> = {},
  ): Promise<{
    measure: InferredTarget | undefined;
    measureBuild: InferredTarget | undefined;
  }> {
    measurementFilesService.list.mockResolvedValue([{ ...BOTH, ...files }]);
    const targets = await service.buildTargets({
      compared: new Set(),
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
    hashedFilesService.listMissing.mockReturnValue([]);
    measurementFilesService = createMock<MeasurementFilesService>();
    ({ instance: service } = await buildTestingModule(TargetsService, {
      imports: [WeighedFilesModule],
      providers: [
        WeighedInputsService,
        { provide: HashedFilesService, useValue: hashedFilesService },
        { provide: MeasurementFilesService, useValue: measurementFilesService },
      ],
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TargetsService, {
      mocks: [
        HashedFilesService,
        MeasurementFilesService,
        WeighedInputsService,
      ],
    });

    expect(instance).toBeInstanceOf(TargetsService);
  });

  /** What hashes the build a project weighs, built or committed. */
  const WEIGHED = [
    { dependentTasksOutputFiles: "dist/app/**", transitive: true },
    "{workspaceRoot}/dist/app/**",
  ];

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
      inputs: [
        "production",
        "^production",
        "!{projectRoot}/report.json",
        ...WEIGHED,
      ],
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

  it("hashes the markdown it edits, and the configuration with what it imports, where its other inputs leave them out", async () => {
    hashedFilesService.listMissing.mockImplementation((files) => [...files]);

    const sources = ["app/codometer.config.ts", "shared/limits.ts"];
    const { measure, measureBuild } = await build(
      { sources },
      { inputs: ["extra"] },
    );

    expect(measure?.inputs).toStrictEqual([
      "default",
      "extra",
      "{workspaceRoot}/app/codometer.config.ts",
      "{workspaceRoot}/shared/limits.ts",
    ]);
    expect(measureBuild?.inputs).toStrictEqual([
      "production",
      "^production",
      "!{projectRoot}/report.json",
      "extra",
      ...WEIGHED,
      "{workspaceRoot}/app/README.md",
      "{workspaceRoot}/app/codometer.config.ts",
      "{workspaceRoot}/shared/limits.ts",
    ]);
  });

  it("caches neither measure of a configuration Nx cannot see whole", async () => {
    const { measure, measureBuild } = await build({ isTracked: false });

    expect(measure?.cache).toBe(false);
    expect(measureBuild?.cache).toBe(false);
  });

  it.each([
    ["app", "{workspaceRoot}/app/**/*"],
    [".", "{workspaceRoot}/**/*"],
  ])(
    "hashes the projects within %s, which it measures too",
    async (projectRoot, input) => {
      measurementFilesService.list.mockResolvedValue([
        { ...BOTH, projectRoot },
      ]);
      const targets = await service.buildTargets({
        compared: new Set(),
        namedInputs: {},
        pluginOptions: new OptionsService().resolvePluginOptions({
          projectConfigurationPath: "codometer.config.ts",
        }),
        projectRoots: [projectRoot, "app/nested"],
        workspaceRoot: "/workspace",
      });

      expect(
        targets.get(projectRoot)?.["codometer-measure"]?.inputs,
      ).toStrictEqual(["default", input]);
    },
  );

  it("hashes the projects within one whose report counts their source, once each", async () => {
    const { measureBuild } = await build(
      { weighed: [] },
      {},
      { projectRoots: ["app", "app/nested", "app/nested/deeper", "apple"] },
    );

    expect(measureBuild?.inputs).toStrictEqual([
      "production",
      "^production",
      "!{projectRoot}/report.json",
      "{workspaceRoot}/app/nested/**/*",
    ]);
  });

  it("weighs whatever is there, uncached and waiting for nothing, where a registration names no build", async () => {
    const { measureBuild } = await build({}, { buildTargetName: false });

    expect(measureBuild).toMatchObject({
      cache: false,
      options: { config: "codometer.config.ts", skipBuildCheck: true },
    });
    expect(measureBuild).not.toHaveProperty("dependsOn");
  });

  it("adds a compare target only to a project a report can be made of", async () => {
    measurementFilesService.list.mockResolvedValue([
      BOTH,
      { ...BOTH, projectRoot: "loose" },
    ]);
    const targets = await service.buildTargets({
      compared: new Set(["app"]),
      namedInputs: {},
      pluginOptions: new OptionsService().resolvePluginOptions({
        configurationPath: "codometer.workspace.ts",
        projectConfigurationPath: "codometer.config.ts",
      }),
      projectRoots: ["app", "loose"],
      workspaceRoot: "/workspace",
    });

    expect(targets.get("app")).toHaveProperty("codometer-compare");
    expect(targets.get("loose")).not.toHaveProperty("codometer-compare");
  });

  it("excludes no report kept outside the project, which it never hashes", async () => {
    const { measureBuild } = await build({
      json: {
        output: {
          output: "{workspaceRoot}/reports/a.json",
          path: "reports/a.json",
        },
      },
    });

    expect(measureBuild?.inputs).toStrictEqual([
      "production",
      "^production",
      ...WEIGHED,
    ]);
    expect(measureBuild?.outputs?.[0]).toBe("{workspaceRoot}/reports/a.json");
  });

  it.each<[string, string, string, PluginInput[]]>([
    [
      "in a folder it weighs",
      "dist/app/**",
      "dist/app/report.json",
      [
        built("dist/app/!(report.json)"),
        built("dist/app/!(report.json)/**/*"),
        "{workspaceRoot}/dist/app/**",
        "!{workspaceRoot}/dist/app/report.json",
      ],
    ],
    [
      "deeper in a folder it weighs, but for a build's output",
      "dist/app/**",
      "dist/app/a/report.json",
      [
        built("dist/app/**"),
        "{workspaceRoot}/dist/app/**",
        "!{workspaceRoot}/dist/app/a/report.json",
      ],
    ],
    [
      "in a workspace it weighs whole",
      "**/*",
      "report.json",
      [
        built("!(report.json)"),
        built("!(report.json)/**/*"),
        "{workspaceRoot}/**/*",
        "!{workspaceRoot}/report.json",
      ],
    ],
    [
      "that a narrower glob matches",
      "dist/app/*.json",
      "dist/app/report.json",
      [
        built("dist/app/*.json"),
        "{workspaceRoot}/dist/app/*.json",
        "!{workspaceRoot}/dist/app/report.json",
      ],
    ],
    [
      "whose name reads as a glob",
      "dist/app/**",
      "dist/app/[report].json",
      [
        built("dist/app/**"),
        "{workspaceRoot}/dist/app/**",
        "!{workspaceRoot}/dist/app/[report].json",
      ],
    ],
  ])(
    "never hashes the report it writes %s",
    async (_case, glob, file, expected) => {
      const { measureBuild } = await build({
        json: { output: { output: `{workspaceRoot}/${file}`, path: file } },
        weighed: [glob],
      });

      expect(measureBuild?.inputs?.slice(2)).toStrictEqual(expected);
    },
  );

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
