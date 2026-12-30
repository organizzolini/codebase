import { existsSync, statSync } from "node:fs";
import path from "node:path";

import {
  AddressService,
  CallidescopeService,
  FileFilterService,
  RunService,
  TracedProjectsService,
} from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { ConfigurationFileNotFoundError } from "@callidescope/interface";
import {
  MarkdownReportService,
  OutputJsonService,
  ProjectReportsService,
  WriteDestinationsService,
} from "@callidescope/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ConfigurationInputsService,
  WorkspaceProjectService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { OptionsService } from "../options/options.service";
import { ProjectsService } from "../projects/projects.service";

import { InferredProjectsService } from "./modules/inferred-projects/inferred-projects.service";
import { ReportOutputsService } from "./modules/report-outputs/report-outputs.service";
import { TargetsService } from "./modules/targets/targets.service";
import { VerdictService } from "./modules/verdict/verdict.service";
import { EMPTY_TRACE_REPORT } from "./plugin.constants";
import { PluginService } from "./plugin.service";

import type { ResolvedTraceScope } from "./plugin.types";
import type { CallidescopeMeasurement } from "@callidescope/core";
import type {
  ProjectLimits,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
} from "@callidescope/input";
import type {
  CallGraphResult,
  CallGraphSummary,
  DeepStackFinding,
  ProjectReport,
  ReactResult,
  WideCallableFinding,
} from "@callidescope/interface";
import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { ProjectGraph } from "@nx/devkit";
import type { Stats } from "node:fs";

/** The workspace configuration every run must name. */
const CONFIGURATION_PATH = "configuration/callidescope.config.ts";

/** Where the registration says each project keeps its own configuration. */
const PROJECT_CONFIGURATION_PATH = "configuration/callidescope.config.ts";

/** Where each fixture project keeps its tsconfig, told rather than assumed. */
const PROJECT_TSCONFIG_PATH = "configuration/tsconfig.json";

vi.mock("node:fs", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

/** Stubbed run's resolved limits, so forwarded lookups can be pinned. */
const LIMITS: ProjectLimitsLookup = {
  byProject: new Map(),
  workspace: createMock<ProjectLimits>(),
};

/** The per-project reports a stubbed run produced, keyed by project. */
const REPORTS: ProjectReport[] = [
  createMock<ProjectReport>({ projectName: "packages/alpha" }),
  createMock<ProjectReport>({ projectName: "packages/beta" }),
];

/** A graph of two projects, one depending on the other. */
const GRAPH: ProjectGraph = {
  dependencies: {
    alpha: [{ source: "alpha", target: "beta", type: "static" }],
    beta: [],
  },
  nodes: {
    alpha: { data: { root: "packages/alpha" }, name: "alpha", type: "lib" },
    beta: { data: { root: "packages/beta" }, name: "beta", type: "lib" },
  },
};

describe(PluginService, () => {
  let callidescopeService: ReturnType<typeof createMock<CallidescopeService>>;
  let configurationInputsService: ReturnType<
    typeof createMock<ConfigurationInputsService>
  >;
  let configurationService: ReturnType<typeof createMock<ConfigurationService>>;
  let fileFilterService: ReturnType<typeof createMock<FileFilterService>>;
  let markdownReportService: ReturnType<
    typeof createMock<MarkdownReportService>
  >;
  let projectReportsService: ReturnType<
    typeof createMock<ProjectReportsService>
  >;
  let logger: BuiltTestingModule<unknown>["logger"];
  let projectsService: ProjectsService;
  let reportOutputsService: ReturnType<typeof createMock<ReportOutputsService>>;
  let service: PluginService;

  beforeAll(async () => {
    callidescopeService = createMock<CallidescopeService>();
    configurationInputsService = createMock<ConfigurationInputsService>();
    configurationService = createMock<ConfigurationService>();
    fileFilterService = createMock<FileFilterService>();
    markdownReportService = createMock<MarkdownReportService>();
    projectReportsService = createMock<ProjectReportsService>();
    projectsService = new ProjectsService();
    reportOutputsService = createMock<ReportOutputsService>();

    const built = await buildTestingModule(PluginService, {
      providers: [
        { provide: CallidescopeService, useValue: callidescopeService },
        {
          provide: ConfigurationInputsService,
          useValue: configurationInputsService,
        },
        { provide: ConfigurationService, useValue: configurationService },
        { provide: FileFilterService, useValue: fileFilterService },
        { provide: MarkdownReportService, useValue: markdownReportService },
        InferredProjectsService,
        OptionsService,
        { provide: ProjectReportsService, useValue: projectReportsService },
        { provide: ProjectsService, useValue: projectsService },
        { provide: ReportOutputsService, useValue: reportOutputsService },
        TargetsService,
        {
          provide: TracedProjectsService,
          useValue: createMock<TracedProjectsService>(),
        },
        // The real one, over the mocked `ConfigurationService` beside it: what
        // configuration a run resolves is the thing several cases below pin,
        // and a stub of it would pin the stub instead.
        RunService,
        { provide: AddressService, useValue: createMock<AddressService>() },
        {
          provide: OutputJsonService,
          useValue: createMock<OutputJsonService>(),
        },
        {
          provide: WriteDestinationsService,
          useValue: createMock<WriteDestinationsService>(),
        },
        // The real one, over the mocked `ProjectReportsService`: the verdicts
        // below are its output, and a stub of it would pin the stub instead.
        VerdictService,
        WorkspaceProjectService,
      ],
    });

    ({ instance: service, logger } = built);
  });

  beforeEach(() => {
    configurationInputsService.list.mockImplementation(
      ({ configurations }) => ({
        problem: undefined,
        projects: new Map(
          [...configurations.keys()].map((project) => [
            project,
            { inputs: ["{workspaceRoot}/shared/limits.ts"], isTracked: true },
          ]),
        ),
      }),
    );
    configurationService.requireConfigurationPath.mockImplementation(
      (value: string | undefined): string => value ?? "",
    );
    configurationService.requireProjectConfigurationPath.mockImplementation(
      (value: string | undefined): string => value ?? "",
    );
    configurationService.requireProjectTsconfigPath.mockImplementation(
      (value: string | undefined): string => value ?? "",
    );
    configurationService.resolveDirectories.mockImplementation(({ named }) => [
      ...(named ?? []),
    ]);
    vi.mocked(existsSync).mockReturnValue(true);
    vi.mocked(statSync).mockReturnValue(
      createMock<Stats>({ isFile: () => true }),
    );
    vi.spyOn(projectsService, "readProjectGraph").mockResolvedValue(GRAPH);
    configurationService.loadConfigurationFile.mockResolvedValue({
      authored: {},
      configuration: createMock<ResolvedCallidescopeConfiguration>({
        exclude: [],
        excludeFrom: [],
        projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
        projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        skipsHiddenFolders: true,
      }),
      path: "/workspace/callidescope.config.ts",
    });
    fileFilterService.buildFileFilter.mockReturnValue({
      isExcluded: (): boolean => false,
    });
    reportOutputsService.readProjectReports.mockResolvedValue({});
    // The real gathering, over the stubbed read above.
    reportOutputsService.collectReports.mockImplementation(async (args) => {
      const real: ReportOutputsService = ReportOutputsService.prototype;

      return await real.collectReports.call(reportOutputsService, args);
    });
  });

  /**
   * Stubs one trace outcome, typed rather than cast. Findings are answered twice: as the run's
   * and as the scope's.
   */
  /** The projects each stubbed trace starts from. */
  const STARTED = ["packages/alpha", "packages/beta"];

  function stubOutcome(args: {
    callableCount: number;
    deepStacks: DeepStackFinding[];
    reactResults?: ReactResult[];
    wideCallables: WideCallableFinding[];
  }): void {
    projectReportsService.findUnreadProjects.mockReturnValue([]);
    callidescopeService.measure.mockResolvedValue(
      createMock<CallidescopeMeasurement>({
        projectLimits: LIMITS,
        result: createMock<CallGraphResult>({
          deepStacks: args.deepStacks,
          projects: REPORTS,
          reactResults: args.reactResults ?? [],
          summary: createMock<CallGraphSummary>({
            callableCount: args.callableCount,
          }),
          wideCallables: args.wideCallables,
        }),
        startingProjectRoots: new Map(STARTED.map((name) => [name, name])),
      }),
    );
    projectReportsService.findOwnedFindings.mockReturnValue({
      deepStacks: args.deepStacks,
      ...(args.reactResults === undefined
        ? {}
        : { reactResults: args.reactResults }),
      wideCallables: args.wideCallables,
    });
  }

  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(PluginService, {
      mocks: [
        TargetsService,
        AddressService,
        CallidescopeService,
        ConfigurationInputsService,
        ConfigurationService,
        InferredProjectsService,
        MarkdownReportService,
        OutputJsonService,
        ProjectReportsService,
        ProjectsService,
        ReportOutputsService,
        WriteDestinationsService,
      ],
      providers: [
        OptionsService,
        // The real one, over the mocked `ConfigurationService` beside it.
        RunService,
        // The real one, over the mocked `ProjectReportsService` beside it.
        VerdictService,
      ],
    });

    expect(instance).toBeInstanceOf(PluginService);
  });

  describe("inferTargets", () => {
    /** What every cached target of a project hashes. */
    const INPUTS = [
      "default",
      "^default",
      `{workspaceRoot}/${CONFIGURATION_PATH}`,
      "{workspaceRoot}/shared/limits.ts",
    ];

    /** Has Nx take `tools`, by its manifest, for a project holding the configuration. */
    function stubTools(): void {
      const prototype = WorkspaceProjectService.prototype;

      vi.spyOn(prototype, "find").mockReturnValueOnce("tools");
      vi.spyOn(prototype, "findProjects").mockReturnValueOnce([
        "packages/alpha",
        "tools",
      ]);
    }

    /** Makes `files`, from the workspace root, the only ones there are. */
    function holdOnly(files: readonly string[]): void {
      const paths = new Set(files.map((file) => `/workspace/${file}`));

      vi.mocked(existsSync).mockImplementation((file) =>
        paths.has(String(file)),
      );
    }

    it("refuses a workspace configuration that names no file", async () => {
      expect.hasAssertions();

      vi.mocked(statSync).mockReturnValue(undefined);

      await expect(
        service.inferTargets({
          options: {
            configurationPath: CONFIGURATION_PATH,
            projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
            projectTsconfigPath: PROJECT_TSCONFIG_PATH,
          },
          projectConfigurationFiles: ["packages/alpha/project.json"],
          workspaceRoot: "/workspace",
        }),
      ).rejects.toThrow(
        `"${CONFIGURATION_PATH}", which is not a file of the workspace`,
      );
    });

    it.each([
      ["at the root, without a root project", "callidescope.config.ts"],
      ["in a plain folder", CONFIGURATION_PATH],
    ])(
      "infers the projects' own targets alone for a configuration %s",
      async (_place, configurationPath) => {
        expect.hasAssertions();

        holdOnly([
          "packages/alpha/project.json",
          `packages/alpha/${PROJECT_TSCONFIG_PATH}`,
        ]);

        const targets = await service.inferTargets({
          options: {
            configurationPath,
            projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
            projectTsconfigPath: PROJECT_TSCONFIG_PATH,
          },
          projectConfigurationFiles: ["packages/alpha/project.json"],
          workspaceRoot: "/workspace",
        });
        const alpha = targets.get("packages/alpha");

        expect([...targets.keys()]).toStrictEqual(["packages/alpha"]);
        expect(alpha?.["callidescope-compare"]?.options).toHaveProperty(
          "projectDirectory",
          "packages/alpha",
        );
        expect(alpha?.["callidescope-measure"]?.cache).toBe(true);
      },
    );

    it.each([
      [
        "without a program",
        [],
        ["callidescope-compare", "callidescope-measure"],
        false,
      ],
      [
        "with a program",
        [`tools/${PROJECT_TSCONFIG_PATH}`],
        [
          "callidescope-breadth",
          "callidescope-depth",
          "callidescope-compare",
          "callidescope-measure",
        ],
        undefined,
      ],
    ])(
      "gives a package.json project holding the configuration, %s, the workspace's targets",
      async (_case, programs, names, covered) => {
        expect.hasAssertions();

        holdOnly([
          "packages/alpha/project.json",
          `packages/alpha/${PROJECT_TSCONFIG_PATH}`,
          "package.json",
          "tools/package.json",
          "fixtures/package.json",
          `fixtures/${PROJECT_TSCONFIG_PATH}`,
          ...programs,
        ]);
        stubTools();

        const targets = await service.inferTargets({
          options: {
            configurationPath: "tools/callidescope.config.ts",
            projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
            projectTsconfigPath: PROJECT_TSCONFIG_PATH,
          },
          projectConfigurationFiles: [
            "packages/alpha/project.json",
            "tools/package.json",
            "fixtures/package.json",
          ],
          workspaceRoot: "/workspace",
        });
        const tools = targets.get("tools");

        // A stray manifest would add a project, were it given a target.
        expect(targets.has("fixtures")).toBe(false);
        expect(Object.keys(tools ?? {})).toStrictEqual(names);
        expect(tools?.["callidescope-measure"]?.cache).toBe(false);
        expect(tools?.["callidescope-measure"]?.options["covered"]).toBe(
          covered,
        );
      },
    );

    it("reads a configuration path written with a leading ./", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        options: {
          configurationPath: `./${CONFIGURATION_PATH}`,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["configuration/project.json"],
        workspaceRoot: "/workspace",
      });
      const measure = targets.get("configuration")?.["callidescope-measure"];

      expect(measure?.cache).toBe(false);
      expect(measure?.inputs).toContain(
        `{workspaceRoot}/${CONFIGURATION_PATH}`,
      );
    });

    it("infers all four targets onto a covered project", async () => {
      expect.hasAssertions();

      const inferred = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect([...inferred.keys()]).toStrictEqual(["packages/alpha"]);
      // With no target-name overrides, all four defaults are inferred.
      expect(Object.keys(inferred.get("packages/alpha") ?? {})).toStrictEqual([
        "callidescope-breadth",
        "callidescope-depth",
        "callidescope-compare",
        "callidescope-measure",
      ]);
    });

    it("names the measure and compare targets from the registration", async () => {
      expect.hasAssertions();

      const inferred = await service.inferTargets({
        options: {
          compareTargetName: "compare",
          configurationPath: CONFIGURATION_PATH,
          measureTargetName: "measure",
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(Object.keys(inferred.get("packages/alpha") ?? {})).toStrictEqual([
        "callidescope-breadth",
        "callidescope-depth",
        "compare",
        "measure",
      ]);
    });

    it("hashes the named source input for a project and its dependencies", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
          sourceInput: "callidescope-source",
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(
        targets.get("packages/alpha")?.["callidescope-measure"]?.inputs,
      ).toStrictEqual([
        "callidescope-source",
        "^callidescope-source",
        `{workspaceRoot}/${CONFIGURATION_PATH}`,
        "{workspaceRoot}/shared/limits.ts",
        `{projectRoot}/${PROJECT_CONFIGURATION_PATH}`,
      ]);
    });

    it("caches nothing read from a file git ignores, or may, its ignore files included", async () => {
      expect.hasAssertions();

      configurationService.loadConfigurationFile.mockResolvedValue({
        authored: {},
        configuration: createMock<ResolvedCallidescopeConfiguration>({
          exclude: [],
          excludeFrom: ["shared/ignored"],
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
          skipsHiddenFolders: true,
        }),
        path: "/workspace/callidescope.config.ts",
      });
      configurationInputsService.list.mockImplementation(
        ({ configurations }) => ({
          problem: "not a git repository",
          projects: new Map(
            [...configurations.keys()].map((project) => [
              project,
              { inputs: [], isTracked: false },
            ]),
          ),
        }),
      );

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });
      const [listed] = configurationInputsService.list.mock.lastCall ?? [];

      expect([...(listed?.configurations.values() ?? [])]).toStrictEqual([
        [
          `/workspace/${CONFIGURATION_PATH}`,
          "/workspace/shared/ignored",
          `/workspace/packages/alpha/${PROJECT_CONFIGURATION_PATH}`,
        ],
      ]);
      expect(
        Object.values(targets.get("packages/alpha") ?? {}).map(
          ({ cache }) => cache,
        ),
      ).toStrictEqual([false, false, false, false]);
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining("git could not say"),
        undefined,
        { problem: "not a git repository" },
      );
    });

    it("adds the registration's own inputs to every target", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          inputs: ["{workspaceRoot}/tool/**"],
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });
      const inferred = Object.values(targets.get("packages/alpha") ?? {});

      const cached = inferred.filter((target) => target.cache);

      expect(cached).toHaveLength(3);

      for (const target of cached) {
        expect(target.inputs).toContain("{workspaceRoot}/tool/**");
      }
    });

    it("points each target at its own executor, cached on the configuration", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(targets.get("packages/alpha")).toStrictEqual({
        "callidescope-breadth": {
          cache: true,
          executor: "@callidescope/nx:breadth",
          inputs: INPUTS,
          options: { configuration: CONFIGURATION_PATH },
        },
        "callidescope-compare": {
          cache: false,
          executor: "@callidescope/nx:compare",
          inputs: ["default", "^default", "{workspaceRoot}/shared/limits.ts"],
          options: {
            configuration: CONFIGURATION_PATH,
            projectDirectory: "packages/alpha",
          },
        },
        "callidescope-depth": {
          cache: true,
          executor: "@callidescope/nx:depth",
          inputs: INPUTS,
          options: { configuration: CONFIGURATION_PATH },
        },
        "callidescope-measure": {
          cache: true,
          configurations: { check: {}, write: { write: true } },
          defaultConfiguration: "check",
          executor: "@callidescope/nx:measure",
          // The project's own limits join the workspace's, and they join as a
          // `{projectRoot}` glob: a workspace-wide one would invalidate every
          // project's verdict whenever any project changed a limit.
          inputs: [...INPUTS, `{projectRoot}/${PROJECT_CONFIGURATION_PATH}`],
          options: { configuration: CONFIGURATION_PATH },
          outputs: [],
        },
      });
    });

    it("hashes each report a project publishes, and lets only write declare it", async () => {
      expect.hasAssertions();

      reportOutputsService.readProjectReports.mockResolvedValue({
        markdownReport: "packages/alpha/a.md",
        mermaidReport: "packages/alpha/b.md",
      });
      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });
      const measure = targets.get("packages/alpha")?.["callidescope-measure"];

      // An option a configuration leaves unset drops its output, so a check
      // restores nothing over a newer report.
      expect(measure?.configurations).toStrictEqual({
        check: {},
        write: {
          markdownReport: "packages/alpha/a.md",
          mermaidReport: "packages/alpha/b.md",
          write: true,
        },
      });
      expect(measure?.outputs).toStrictEqual([
        "{options.markdownReport}",
        "{options.mermaidReport}",
      ]);
      expect(measure?.inputs?.slice(-2)).toStrictEqual([
        "{workspaceRoot}/packages/alpha/a.md",
        "{workspaceRoot}/packages/alpha/b.md",
      ]);
    });

    it("has the project holding the configuration measure and compare the workspace, uncached", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: [
          "configuration/project.json",
          "packages/alpha/project.json",
        ],
        workspaceRoot: "/workspace",
      });
      const workspace = targets.get("configuration");

      expect(workspace?.["callidescope-compare"]?.options).toStrictEqual({
        configuration: CONFIGURATION_PATH,
      });
      // Its write reads every project, which no list of inputs would follow.
      expect(workspace?.["callidescope-measure"]).toStrictEqual({
        cache: false,
        configurations: {
          check: {},
          write: { workspace: true, write: true },
        },
        defaultConfiguration: "check",
        executor: "@callidescope/nx:measure",
        inputs: [...INPUTS, `{projectRoot}/${PROJECT_CONFIGURATION_PATH}`],
        options: { configuration: CONFIGURATION_PATH },
      });
    });

    it("has the workspace project check every project where none is covered", async () => {
      expect.hasAssertions();

      vi.mocked(existsSync).mockImplementation(
        (file) => path.basename(String(file)) === "project.json",
      );

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["configuration/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(Object.keys(targets.get("configuration") ?? {})).toStrictEqual([
        "callidescope-compare",
        "callidescope-measure",
      ]);
      expect(
        targets.get("configuration")?.["callidescope-measure"]?.options,
      ).toStrictEqual({
        configuration: CONFIGURATION_PATH,
        workspace: true,
      });
    });

    it("gates a project that configures nothing of its own", async () => {
      expect.hasAssertions();

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/beta/project.json"],
        workspaceRoot: "/workspace",
      });

      // Nothing is read from beside the project to decide this: the input
      // glob matches no file, so the target is there and the limits it
      // enforces are the ones the workspace declared.
      expect(
        targets.get("packages/beta")?.["callidescope-measure"],
      ).toBeDefined();
    });

    it("gives a project the configuration excludes its lookups alone", async () => {
      expect.hasAssertions();

      // Its own code is never traced, so a check there would judge the
      // project's dependencies and report green for code it never read.
      fileFilterService.buildFileFilter.mockReturnValue({
        isExcluded: (candidatePath: string): boolean =>
          candidatePath ===
          `packages/ic-suite/callidescope/callidescope-examples/${PROJECT_TSCONFIG_PATH}`,
      });

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: [
          "packages/ic-suite/callidescope/callidescope-examples/project.json",
          "packages/alpha/project.json",
        ],
        workspaceRoot: "/workspace",
      });

      expect(
        Object.keys(
          targets.get("packages/ic-suite/callidescope/callidescope-examples") ??
            {},
        ),
      ).toStrictEqual(["callidescope-breadth", "callidescope-depth"]);
      // The exclusion is one project's, never the run's.
      expect(
        targets.get("packages/alpha")?.["callidescope-measure"],
      ).toBeDefined();
    });

    it("excludes nothing when the configuration cannot be loaded", async () => {
      expect.hasAssertions();

      configurationService.loadConfigurationFile.mockRejectedValue(
        new Error("Cannot find module"),
      );

      // Inference runs while Nx builds the project graph, where a throw stops
      // every command in the workspace rather than one task.
      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(
        targets.get("packages/alpha")?.["callidescope-measure"],
      ).toBeDefined();
    });

    it("reads the workspace configuration once rather than once per project", async () => {
      expect.hasAssertions();

      await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: [
          "packages/alpha/project.json",
          "packages/beta/project.json",
        ],
        workspaceRoot: "/workspace",
      });

      expect(configurationService.loadConfigurationFile).toHaveBeenCalledTimes(
        1,
      );
    });

    it("reads the workspace configuration relative to the workspace root", async () => {
      expect.hasAssertions();

      await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(configurationService.loadConfigurationFile).toHaveBeenCalledWith({
        configurationPath: `/workspace/${CONFIGURATION_PATH}`,
      });
    });

    it("skips a project with no TypeScript program of its own", async () => {
      expect.hasAssertions();

      vi.mocked(existsSync).mockImplementation(
        (file) => path.basename(String(file)) === "project.json",
      );

      await expect(
        service
          .inferTargets({
            options: {
              configurationPath: CONFIGURATION_PATH,
              projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
              projectTsconfigPath: PROJECT_TSCONFIG_PATH,
            },
            projectConfigurationFiles: ["applications/affirmancy/project.json"],
            workspaceRoot: "/workspace",
          })
          .then((targets) => targets.size),
      ).resolves.toBe(0);
    });

    it("reads the project limits from wherever the registration says", async () => {
      expect.hasAssertions();

      configurationService.loadConfigurationFile.mockResolvedValue({
        authored: {},
        configuration: createMock<ResolvedCallidescopeConfiguration>({
          exclude: [],
          excludeFrom: [],
          projectConfigurationPath: "limits/callidescope.config.ts",
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
          skipsHiddenFolders: true,
        }),
        path: "/workspace/callidescope.config.ts",
      });

      const targets = await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: "limits/callidescope.config.ts",
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(
        targets.get("packages/alpha")?.["callidescope-measure"]?.inputs,
      ).toContain("{projectRoot}/limits/callidescope.config.ts");
    });

    it("refuses a registration that disagrees with the workspace configuration", async () => {
      expect.hasAssertions();

      await expect(
        service.inferTargets({
          options: {
            configurationPath: CONFIGURATION_PATH,
            projectConfigurationPath: "elsewhere.config.ts",
            projectTsconfigPath: PROJECT_TSCONFIG_PATH,
          },
          projectConfigurationFiles: ["packages/alpha/project.json"],
          workspaceRoot: "/workspace",
        }),
      ).rejects.toThrow(
        `The nx.json registration sets projectConfigurationPath to "elsewhere.config.ts", but ${CONFIGURATION_PATH} sets "${PROJECT_CONFIGURATION_PATH}". Both must name the same path.`,
      );
    });

    it.each([
      ["projectConfigurationPath", { projectConfigurationPath: undefined }],
      ["projectTsconfigPath", { projectTsconfigPath: undefined }],
    ])(
      "says none when the workspace configuration declares no %s",
      async (_setting, declaration) => {
        expect.hasAssertions();

        configurationService.loadConfigurationFile.mockResolvedValueOnce({
          authored: {},
          configuration: createMock<ResolvedCallidescopeConfiguration>({
            exclude: [],
            excludeFrom: [],
            projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
            projectTsconfigPath: PROJECT_TSCONFIG_PATH,
            skipsHiddenFolders: true,
            ...declaration,
          }),
          path: "/workspace/callidescope.config.ts",
        });

        await expect(
          service.inferTargets({
            options: {
              configurationPath: CONFIGURATION_PATH,
              projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
              projectTsconfigPath: PROJECT_TSCONFIG_PATH,
            },
            projectConfigurationFiles: ["packages/alpha/project.json"],
            workspaceRoot: "/workspace",
          }),
        ).rejects.toThrow(`${CONFIGURATION_PATH} sets none.`);
      },
    );

    it("looks for each project's tsconfig at the registered path, and nowhere else", async () => {
      expect.hasAssertions();

      await service.inferTargets({
        options: {
          configurationPath: CONFIGURATION_PATH,
          projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
          projectTsconfigPath: PROJECT_TSCONFIG_PATH,
        },
        projectConfigurationFiles: ["packages/alpha/project.json"],
        workspaceRoot: "/workspace",
      });

      expect(existsSync).toHaveBeenCalledWith(
        `/workspace/packages/alpha/${PROJECT_TSCONFIG_PATH}`,
      );
      expect(existsSync).not.toHaveBeenCalledWith(
        "/workspace/packages/alpha/tsconfig.json",
      );
    });

    it("refuses a registration whose tsconfig path disagrees with the workspace configuration", async () => {
      expect.hasAssertions();

      await expect(
        service.inferTargets({
          options: {
            configurationPath: CONFIGURATION_PATH,
            projectConfigurationPath: PROJECT_CONFIGURATION_PATH,
            projectTsconfigPath: "tsconfig.json",
          },
          projectConfigurationFiles: ["packages/alpha/project.json"],
          workspaceRoot: "/workspace",
        }),
      ).rejects.toThrow(
        `The nx.json registration sets projectTsconfigPath to "tsconfig.json", but ${CONFIGURATION_PATH} sets "${PROJECT_TSCONFIG_PATH}". Both must name the same path.`,
      );
    });
  });

  describe("describeRefusedScope", () => {
    /** A scope with nothing refused, overridden per case. */
    function buildScope(
      overrides: Partial<ResolvedTraceScope> = {},
    ): ResolvedTraceScope {
      return {
        directories: [],
        knownNames: ["alpha", "beta"],
        knownTags: ["type:package"],
        projectNames: [],
        selectedDirectories: [],
        unknownNames: [],
        unmatchedTags: [],
        ...overrides,
      };
    }

    it("names an unknown project beside the names the workspace has", () => {
      expect.hasAssertions();

      expect(
        service.describeRefusedScope(buildScope({ unknownNames: ["absent"] })),
      ).toBe("Unknown Nx projects: absent. Known: alpha, beta.");
    });

    it("names an unmatched tag beside the tags the workspace carries", () => {
      expect.hasAssertions();

      expect(
        service.describeRefusedScope(
          buildScope({ unmatchedTags: ["typ:package"] }),
        ),
      ).toBe("Unmatched Nx tags: typ:package. Known: type:package.");
    });

    it("names both kinds of mistake at once", () => {
      expect.hasAssertions();

      // Two typos is two things to fix, not two runs.
      expect(
        service.describeRefusedScope(
          buildScope({
            unknownNames: ["absent"],
            unmatchedTags: ["typ:package"],
          }),
        ),
      ).toBe(
        "Unknown Nx projects: absent. Known: alpha, beta. Unmatched Nx tags: typ:package. Known: type:package.",
      );
    });
  });

  describe("resolveTraceScope", () => {
    it("widens the selection along the Nx dependency graph", async () => {
      expect.hasAssertions();

      await expect(
        service.resolveTraceScope({
          projectNames: ["alpha"],
          tags: [],
          withDependencies: true,
        }),
      ).resolves.toMatchObject({
        directories: ["packages/alpha", "packages/beta"],
        projectNames: ["alpha", "beta"],
        // The widening reaches the trace and not the verdict: a dependency
        // pulled in here is measured by this run and judged by its own. The
        // roots rather than the Nx names, because a report's `projectName` is
        // the directory holding the project's `tsconfig.json`.
        selectedDirectories: ["packages/alpha"],
      });
    });

    it.each([
      ["leaves out a root only depended on", "beta", ["packages/beta"]],
      ["traces a root it was named", "root", [".", "packages/beta"]],
    ])("%s", async (_case, projectName, directories) => {
      expect.hasAssertions();

      vi.spyOn(projectsService, "readProjectGraph").mockResolvedValue({
        dependencies: {
          beta: [{ source: "beta", target: "root", type: "static" }],
          root: [{ source: "root", target: "beta", type: "static" }],
        },
        nodes: {
          beta: { data: { root: "packages/beta" }, name: "beta", type: "lib" },
          root: { data: { root: "." }, name: "root", type: "lib" },
        },
      });

      await expect(
        service.resolveTraceScope({
          projectNames: [projectName],
          tags: [],
          withDependencies: true,
        }),
      ).resolves.toMatchObject({ directories });
    });

    it("leaves the selection alone when asked not to widen it", async () => {
      expect.hasAssertions();

      await expect(
        service.resolveTraceScope({
          projectNames: ["alpha"],
          tags: [],
          withDependencies: false,
        }),
      ).resolves.toMatchObject({
        directories: ["packages/alpha"],
        projectNames: ["alpha"],
      });
    });

    it("reports a name the workspace does not have", async () => {
      expect.hasAssertions();

      await expect(
        service.resolveTraceScope({
          projectNames: ["absent"],
          tags: ["absent:tag"],
          withDependencies: true,
        }),
      ).resolves.toMatchObject({
        knownNames: ["alpha", "beta"],
        unknownNames: ["absent"],
        unmatchedTags: ["absent:tag"],
      });
    });
  });

  describe("runCheck", () => {
    /** Stubs one gated trace, typed rather than cast. */
    function stubGate(
      args: {
        callableCount?: number;
        deepStacks?: DeepStackFinding[];
        reactResults?: ReactResult[];
        wideCallables?: WideCallableFinding[];
      } = {},
    ): void {
      stubOutcome({
        callableCount: args.callableCount ?? 143,
        deepStacks: args.deepStacks ?? [],
        ...(args.reactResults === undefined
          ? {}
          : { reactResults: args.reactResults }),
        wideCallables: args.wideCallables ?? [],
      });
      markdownReportService.renderFindings.mockReturnValue("## Findings");
    }

    it("reports a missing configuration file as a failed check, tracing nothing", async () => {
      expect.hasAssertions();

      const error = new ConfigurationFileNotFoundError("/workspace/missing.ts");

      configurationService.loadConfigurationFile.mockRejectedValue(error);

      await expect(
        service.runCheck({
          configurationPath: "missing.ts",
          directories: ["packages/alpha"],
          judgedProjectNames: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toStrictEqual({ ok: false, report: error.message });
      expect(callidescopeService.measure).not.toHaveBeenCalled();
    });

    it("passes a workspace with nothing over a limit", async () => {
      expect.hasAssertions();

      stubGate();

      await expect(
        service.runCheck({
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          judgedProjectNames: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toMatchObject({ ok: true });
    });

    it("judges every project a whole run starts from", async () => {
      expect.hasAssertions();

      stubGate();

      const whole = {
        directories: [],
        judgedProjectNames: undefined,
      };
      await service.runCheck({
        ...whole,
        configurationPath: CONFIGURATION_PATH,
        workspaceRoot: "/workspace",
      });
      await service.runCheckBatch({
        configurationPath: CONFIGURATION_PATH,
        tasks: [
          { ...whole, id: "tools:callidescope-measure" },
          {
            directories: ["packages/alpha"],
            id: "alpha:callidescope-measure",
            judgedProjectNames: ["packages/alpha"],
          },
        ],
        workspaceRoot: "/workspace",
      });

      // No directory is every directory, which a batch's others must not narrow.
      for (const [traced] of callidescopeService.measure.mock.calls) {
        expect(traced.directories).toStrictEqual([]);
      }

      expect(
        projectReportsService.findUnreadProjects.mock.calls.map(
          ([{ projectNames }]) => projectNames,
        ),
      ).toStrictEqual([STARTED, STARTED, ["packages/alpha"]]);
    });

    it("logs the workspace it traces and what the analysis found", async () => {
      expect.hasAssertions();

      stubGate();

      await service.runCheck({
        configurationPath: CONFIGURATION_PATH,
        directories: ["packages/alpha"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      expect(logger.info).toHaveBeenNthCalledWith(
        1,
        "🔬 Tracing a workspace",
        undefined,
        {
          workspaceRoot: "/workspace",
        },
      );
      expect(logger.info.mock.calls[1]?.slice(0, 2)).toStrictEqual([
        "🔬 Finished an analysis",
        undefined,
      ]);
      expect(logger.info.mock.calls[1]?.[2]).toHaveProperty(
        "maximumDepthTraced",
      );
    });

    it("fails on a stack that ran deeper than the project allows", async () => {
      expect.hasAssertions();

      stubGate({ deepStacks: [createMock<DeepStackFinding>()] });

      await expect(
        service.runCheck({
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          judgedProjectNames: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toMatchObject({ ok: false });
    });

    it("fails on a callable wider than the limit its project declared", async () => {
      expect.hasAssertions();

      // Breadth needs no mode of its own: no limit resolves to `Infinity`, so
      // a project that declared none produces no finding to fail on, and a
      // gate can never be refused for wanting to check it.
      stubGate({ wideCallables: [createMock<WideCallableFinding>()] });

      await expect(
        service.runCheck({
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha"],
          judgedProjectNames: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toMatchObject({ ok: false });
    });

    it("renders a React result through the owned gate output", async () => {
      expect.hasAssertions();

      const reactResult = createMock<ReactResult>({
        metric: "component-depth",
        rootId: "packages/alpha/src/index.ts#0",
      });
      stubGate({ reactResults: [reactResult] });

      const result = await service.runCheck({
        configurationPath: CONFIGURATION_PATH,
        directories: ["packages/alpha"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      expect(result.ok).toBe(false);
      expect(markdownReportService.renderFindings).toHaveBeenCalledWith(
        expect.objectContaining({ reactResults: [reactResult] }),
      );
    });

    it("fails a gate whose run read no code at all", async () => {
      expect.hasAssertions();

      // An `exclude` that over-matches is what reaches this, and a project's
      // own configuration may write one — so a gate that passed here would go
      // permanently and silently green.
      stubGate({ callableCount: 0 });

      const result = await service.runCheck({
        configurationPath: CONFIGURATION_PATH,
        directories: ["packages/alpha"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      expect(result.ok).toBe(false);
      // The reason rather than the findings: there are none to show, and a
      // bare red task leaves a reader guessing.
      expect(result.report).toBe(EMPTY_TRACE_REPORT);
      expect(result.report).toContain("Traced nothing (0 callables)");
      expect(markdownReportService.renderFindings).not.toHaveBeenCalled();
    });

    it("fails a gate that opened none of its own project's files", async () => {
      expect.hasAssertions();

      // The run as a whole is not empty, since dependencies always have something to show,
      // so the run-wide rule above cannot catch this. The judged project's own files went
      // missing, leaving it green over code nothing read.
      stubGate();
      projectReportsService.findUnreadProjects.mockReturnValue([
        "packages/alpha",
      ]);

      const result = await service.runCheck({
        configurationPath: CONFIGURATION_PATH,
        directories: ["packages/alpha", "packages/beta"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      expect(result.ok).toBe(false);
      expect(result.report).toContain("Read nothing of its own");
      // Named rather than counted: `--projects` may judge several, and a
      // reader needs to know which of them the run never opened.
      expect(result.report).toContain("packages/alpha");
      expect(markdownReportService.renderFindings).not.toHaveBeenCalled();
    });

    it("asks whether the projects it judges were read, not whether the run was", async () => {
      expect.hasAssertions();

      stubGate();

      await service.runCheck({
        configurationPath: CONFIGURATION_PATH,
        directories: ["packages/alpha", "packages/beta"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      // The selection and the run's own reports: a project's own `fileCount`
      // is the only thing that separates a clean project from an unread one,
      // and it lives on that project's report.
      expect(projectReportsService.findUnreadProjects).toHaveBeenCalledWith({
        projectNames: ["packages/alpha"],
        reports: REPORTS,
      });
    });

    it("reports only the findings, never the whole run", async () => {
      expect.hasAssertions();

      stubGate();

      const result = await service.runCheck({
        configurationPath: CONFIGURATION_PATH,
        directories: ["packages/alpha"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      // Rendering is the output package's job, so what is pinned here is that
      // the gate asks it for the findings and never for the whole run.
      expect(result.report).toBe("## Findings");
      expect(markdownReportService.renderFindings).toHaveBeenCalledTimes(1);
      expect(markdownReportService.renderRun).not.toHaveBeenCalled();
    });

    it("passes on a breach in a dependency it only measured", async () => {
      expect.hasAssertions();

      stubGate({ deepStacks: [createMock<DeepStackFinding>()] });
      // The run found a deep stack and no project this gate covers owns it.
      // Failing here would name `alpha` for a regression in `beta`, which is
      // the one thing a per-project gate exists to stop.
      projectReportsService.findOwnedFindings.mockReturnValue({
        deepStacks: [],
        wideCallables: [],
      });

      await expect(
        service.runCheck({
          configurationPath: CONFIGURATION_PATH,
          directories: ["packages/alpha", "packages/beta"],
          judgedProjectNames: ["packages/alpha"],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toMatchObject({ ok: true });
    });

    it("judges the projects it was scoped to, by the limits they resolved", async () => {
      expect.hasAssertions();

      stubGate();

      await service.runCheck({
        configurationPath: CONFIGURATION_PATH,
        directories: ["packages/alpha", "packages/beta"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      // The selection rather than the closure, and the run's own resolved
      // limits rather than the configuration's — a project's declared limit
      // reaches a verdict only through this lookup.
      expect(projectReportsService.findOwnedFindings).toHaveBeenCalledWith({
        limits: LIMITS,
        projectNames: ["packages/alpha"],
        reactResults: [],
        reports: REPORTS,
      });
    });

    it("renders the findings it judged rather than the run's", async () => {
      expect.hasAssertions();

      stubGate({ deepStacks: [createMock<DeepStackFinding>()] });
      projectReportsService.findOwnedFindings.mockReturnValue({
        deepStacks: [],
        wideCallables: [],
      });

      await service.runCheck({
        configurationPath: CONFIGURATION_PATH,
        directories: ["packages/alpha", "packages/beta"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      // A gate that printed a finding it passed on would read as broken.
      expect(markdownReportService.renderFindings).toHaveBeenCalledWith(
        expect.objectContaining({ deepStacks: [], wideCallables: [] }),
      );
    });

    it("prefers a configuration path it was handed", async () => {
      expect.hasAssertions();

      stubGate();

      await service.runCheck({
        configurationPath: "elsewhere.ts",
        directories: ["packages/alpha"],
        judgedProjectNames: ["packages/alpha"],
        workspaceRoot: "/workspace",
      });

      expect(configurationService.loadConfigurationFile).toHaveBeenCalledWith({
        configurationPath: "/workspace/elsewhere.ts",
      });
    });
  });

  describe("runCheckBatch", () => {
    const TASKS = [
      {
        directories: ["packages/alpha", "packages/beta"],
        id: "alpha:callidescope-measure",
        judgedProjectNames: ["packages/alpha"],
      },
      {
        directories: ["packages/beta"],
        id: "beta:callidescope-measure",
        judgedProjectNames: ["packages/beta"],
      },
    ];

    beforeEach(() => {
      stubOutcome({ callableCount: 143, deepStacks: [], wideCallables: [] });
      markdownReportService.renderFindings.mockReturnValue("## Findings");
      callidescopeService.measure.mockClear();
    });

    it("traces the union of every task's directories once", async () => {
      expect.hasAssertions();

      await service.runCheckBatch({
        configurationPath: CONFIGURATION_PATH,
        tasks: TASKS,
        workspaceRoot: "/workspace",
      });

      // One trace for the batch is the whole point: each task used to trace
      // the same workspace on its own.
      expect(callidescopeService.measure).toHaveBeenCalledTimes(1);
      expect(callidescopeService.measure).toHaveBeenCalledWith(
        expect.objectContaining({
          directories: ["packages/alpha", "packages/beta"],
        }),
      );
    });

    it("gives each task a verdict from the projects it alone judges", async () => {
      expect.hasAssertions();

      // Only `beta` owns a finding, so only `beta`'s task may fail: a breach
      // found by the shared trace must never fail a task that did not own it.
      projectReportsService.findOwnedFindings.mockImplementation(
        ({ projectNames }) => {
          return projectNames.includes("packages/beta")
            ? {
                deepStacks: [createMock<DeepStackFinding>()],
                wideCallables: [],
              }
            : { deepStacks: [], wideCallables: [] };
        },
      );

      const results = await service.runCheckBatch({
        configurationPath: CONFIGURATION_PATH,
        tasks: TASKS,
        workspaceRoot: "/workspace",
      });

      expect(results["alpha:callidescope-measure"]?.ok).toBe(true);
      expect(results["beta:callidescope-measure"]?.ok).toBe(false);
    });

    it("fails only the task whose own project went unread", async () => {
      expect.hasAssertions();

      projectReportsService.findUnreadProjects.mockImplementation(
        ({ projectNames }) => {
          return projectNames.filter((name) => name === "packages/alpha");
        },
      );

      const results = await service.runCheckBatch({
        configurationPath: CONFIGURATION_PATH,
        tasks: TASKS,
        workspaceRoot: "/workspace",
      });

      expect(results["alpha:callidescope-measure"]?.ok).toBe(false);
      expect(results["alpha:callidescope-measure"]?.report).toContain(
        "Read nothing of its own",
      );
      expect(results["beta:callidescope-measure"]?.ok).toBe(true);
    });

    it("fails every task when the shared run read no code at all", async () => {
      expect.hasAssertions();

      stubOutcome({ callableCount: 0, deepStacks: [], wideCallables: [] });

      const results = await service.runCheckBatch({
        configurationPath: CONFIGURATION_PATH,
        tasks: TASKS,
        workspaceRoot: "/workspace",
      });

      expect(Object.values(results).map((result) => result.ok)).toStrictEqual([
        false,
        false,
      ]);
    });

    it("answers every task with the refusal when the configuration file is missing", async () => {
      expect.hasAssertions();

      configurationService.loadConfigurationFile.mockRejectedValue(
        new ConfigurationFileNotFoundError("/workspace/missing.ts"),
      );

      const results = await service.runCheckBatch({
        configurationPath: "missing.ts",
        tasks: [
          {
            directories: ["packages/alpha"],
            id: "alpha:gate",
            judgedProjectNames: ["packages/alpha"],
          },
          {
            directories: ["packages/beta"],
            id: "beta:gate",
            judgedProjectNames: ["packages/beta"],
          },
        ],
        workspaceRoot: "/workspace",
      });
      const refused = {
        ok: false,
        report: new ConfigurationFileNotFoundError("/workspace/missing.ts")
          .message,
      };

      expect(results).toStrictEqual({
        "alpha:gate": refused,
        "beta:gate": refused,
      });
      expect(callidescopeService.measure).not.toHaveBeenCalled();
    });

    it("answers a batch of no tasks without tracing", async () => {
      expect.hasAssertions();

      await expect(
        service.runCheckBatch({
          configurationPath: CONFIGURATION_PATH,
          tasks: [],
          workspaceRoot: "/workspace",
        }),
      ).resolves.toStrictEqual({});

      expect(callidescopeService.measure).not.toHaveBeenCalled();
    });
  });
});
