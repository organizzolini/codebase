import { ConfigurationService } from "@codependix/input";
import {
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  InputError,
  ProjectConfigurationPathRequiredError,
  ProjectTsconfigPathRequiredError,
  UnknownConfigurationFileTypeError,
} from "@codependix/interface";
import { CombinedOutputService, PathReportService } from "@codependix/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundaryCheckService } from "./modules/boundaries/modules/boundary-check/boundary-check.service";
import { GraphRunService } from "./modules/graph-run/graph-run.service";
import { PathQueryService } from "./modules/path-query/path-query.service";
import { RunContextService } from "./modules/run-context/run-context.service";
import { PATH_MISSING_ARGUMENTS_ERROR } from "./run.constants";
import { RunService } from "./run.service";

import type { MeasureRunResult } from "./modules/graph-run/graph-run.types";
import type { GraphRunContext } from "./modules/run-context/run-context.types";
import type { RunMode } from "@codependix/interface";
import type {
  BoundaryCheckOutcome,
  BoundaryViolation,
  JudgedBoundaryFinding,
} from "@codependix/output";

const VIOLATION: JudgedBoundaryFinding<BoundaryViolation> = {
  cycle: undefined,
  level: "nxProjects",
  message: "layers: a must not depend on b.",
  projects: ["a"],
  rule: "layers",
  scope: "workspace",
  source: "a",
  target: "b",
  verdict: "fail",
};

const FAILING_OUTCOME: BoundaryCheckOutcome = {
  failures: [],
  judgedLevels: ["nxProjects"],
  judgedProjects: [],
  unjudgedLevels: [],
  violations: [VIOLATION],
};

/** Builds the context `RunContextService.build` resolves, judging the named projects. */
function buildContext(judged: string[] = []): GraphRunContext {
  return createMock<GraphRunContext>({
    configuration: { description: "The graphs, by codependix." },
    selectedProjects: judged.map((name) => ({
      absoluteRoot: `/workspace/${name}`,
      name,
      tags: [],
    })),
    workingDirectory: "/workspace",
  });
}

/** Builds what `GraphRunService.exportGraphs` resolves, with no combined data unless named. */
function buildMeasureRun(
  combinedGraphs: MeasureRunResult["combinedGraphs"] = {},
): MeasureRunResult {
  return { combinedGraphs, outcome: { failures: [], results: [] } };
}

/** Builds a run mode, defaulting every flag a test does not name. */
function buildMode(overrides: Partial<RunMode> = {}): RunMode {
  return {
    checksBoundaries: false,
    checksReports: false,
    writes: true,
    ...overrides,
  };
}

/** Each user refusal a run can hit, and the kind of rejection it becomes. */
const REFUSALS = [
  {
    build: () => new ConfigurationPathRequiredError("`--config` flag"),
    kind: "configuration",
    name: "ConfigurationPathRequiredError",
  },
  {
    build: () => new ProjectConfigurationPathRequiredError("`--config` flag"),
    kind: "configuration",
    name: "ProjectConfigurationPathRequiredError",
  },
  {
    build: () => new ProjectTsconfigPathRequiredError("`--config` flag"),
    kind: "configuration",
    name: "ProjectTsconfigPathRequiredError",
  },
  {
    build: () => new ConfigurationFileNotFoundError("missing.config.ts"),
    kind: "configuration",
    name: "ConfigurationFileNotFoundError",
  },
  {
    build: () => new UnknownConfigurationFileTypeError("codependix.config.txt"),
    kind: "configuration",
    name: "UnknownConfigurationFileTypeError",
  },
  {
    build: () => new InputError("--projects selected nothing."),
    kind: "command-line",
    name: "InputError",
  },
] as const;

describe(RunService, () => {
  let boundaryCheckService: BoundaryCheckService;
  let combinedOutputService: CombinedOutputService;
  let configurationService: ConfigurationService;
  let graphRunService: GraphRunService;
  let pathQueryService: PathQueryService;
  let pathReportService: PathReportService;
  let runContextService: RunContextService;
  let service: RunService;

  /** Hands the service a mode, as the configuration service would resolve one. */
  function selectMode(overrides: Partial<RunMode> = {}): void {
    const mode = buildMode(overrides);

    vi.mocked(configurationService.selectMode).mockReturnValue({
      errors: [],
      mode,
    });
    vi.mocked(configurationService.touchesFiles).mockReturnValue(
      mode.checksReports || mode.writes,
    );
  }

  beforeEach(() => {
    boundaryCheckService = createMock<BoundaryCheckService>();
    combinedOutputService = createMock<CombinedOutputService>();
    configurationService = createMock<ConfigurationService>();
    graphRunService = createMock<GraphRunService>();
    pathQueryService = createMock<PathQueryService>();
    pathReportService = createMock<PathReportService>();
    runContextService = createMock<RunContextService>();
    service = new RunService(
      boundaryCheckService,
      combinedOutputService,
      configurationService,
      graphRunService,
      pathQueryService,
      pathReportService,
      runContextService,
    );

    vi.mocked(runContextService.build).mockResolvedValue(buildContext());
    vi.mocked(runContextService.findUnmatchedSelection).mockReturnValue({
      projects: [],
      tags: [],
    });
    vi.mocked(graphRunService.exportGraphs).mockResolvedValue(
      buildMeasureRun(),
    );
    vi.mocked(combinedOutputService.resolveFormat).mockReturnValue({
      errors: [],
      format: "markdown",
    });
    vi.mocked(boundaryCheckService.judgeBoundaries).mockResolvedValue({
      failures: [],
      judgedLevels: ["nxProjects"],
      judgedProjects: [],
      unjudgedLevels: [],
      violations: [],
    });
    vi.mocked(configurationService.requireConfigurationPath).mockReturnValue(
      "codependix.config.ts",
    );
    selectMode();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RunService, {
      mocks: [
        BoundaryCheckService,
        CombinedOutputService,
        ConfigurationService,
        GraphRunService,
        PathQueryService,
        PathReportService,
        RunContextService,
      ],
    });

    expect(instance).toBeInstanceOf(RunService);
  });

  describe("measureWorkspace", () => {
    it("rejects the command line without attempting anything", async () => {
      vi.mocked(configurationService.selectMode).mockReturnValue({
        errors: ["--check needs a value."],
        mode: buildMode({ writes: false }),
      });

      const run = await service.measureWorkspace({ check: true }, "/workspace");

      expect(run.rejection).toStrictEqual({
        kind: "command-line",
        reasons: ["--check needs a value."],
      });
      expect(runContextService.build).not.toHaveBeenCalled();
      expect(graphRunService.exportGraphs).not.toHaveBeenCalled();
      expect(boundaryCheckService.judgeBoundaries).not.toHaveBeenCalled();
    });

    it("combines a --format rejection with a --check rejection", async () => {
      vi.mocked(configurationService.selectMode).mockReturnValue({
        errors: ["--check needs a value."],
        mode: buildMode({ writes: false }),
      });
      vi.mocked(combinedOutputService.resolveFormat).mockReturnValue({
        errors: ['--format does not accept "yaml".'],
        format: "markdown",
      });

      const run = await service.measureWorkspace(
        { check: true, format: "yaml" },
        "/workspace",
      );

      expect(run.rejection).toStrictEqual({
        kind: "command-line",
        reasons: ["--check needs a value.", '--format does not accept "yaml".'],
      });
    });

    it("hands the options to the configuration service for the mode", async () => {
      await service.measureWorkspace(
        { directory: "packages/logging" },
        "/workspace",
      );

      expect(configurationService.selectMode).toHaveBeenCalledWith({
        directory: "packages/logging",
      });
    });

    it("rejects the command line when mode resolution is refused", async () => {
      const error = new InputError("a run mode is required");

      vi.mocked(configurationService.selectMode).mockImplementation(() => {
        throw error;
      });

      const run = await service.measureWorkspace({}, "/workspace");

      expect(run.rejection).toStrictEqual({
        kind: "command-line",
        reasons: ["a run mode is required"],
      });
      expect(run.failure).toBeUndefined();
      expect(graphRunService.exportGraphs).not.toHaveBeenCalled();
    });

    it("still carries a tool fault from mode resolution as the failure", async () => {
      const error = new TypeError("boom");

      vi.mocked(configurationService.selectMode).mockImplementation(() => {
        throw error;
      });

      const run = await service.measureWorkspace({}, "/workspace");

      expect(run.failure).toStrictEqual({ error });
      expect(run.rejection).toBeUndefined();
    });

    it("asks the configuration package to require the --config flag", async () => {
      await service.measureWorkspace(
        { config: "named.config.ts" },
        "/workspace",
      );

      expect(
        configurationService.requireConfigurationPath,
      ).toHaveBeenCalledWith("named.config.ts", "`--config` flag");
    });

    it.each(REFUSALS)(
      "rejects with a $kind rejection when $name is raised for the configuration path",
      async ({ build, kind }) => {
        const error = build();

        vi.mocked(
          configurationService.requireConfigurationPath,
        ).mockImplementation(() => {
          throw error;
        });

        const run = await service.measureWorkspace({}, "/workspace");

        expect(run.rejection).toStrictEqual({
          kind,
          reasons: [error.message],
        });
        expect(run.failure).toBeUndefined();
        expect(runContextService.build).not.toHaveBeenCalled();
      },
    );

    it.each(REFUSALS)(
      "rejects with a $kind rejection when $name is raised building the context",
      async ({ build, kind }) => {
        const error = build();

        vi.mocked(runContextService.build).mockRejectedValue(error);

        const run = await service.measureWorkspace({}, "/workspace");

        expect(run.rejection).toStrictEqual({
          kind,
          reasons: [error.message],
        });
        expect(run.failure).toBeUndefined();
        expect(graphRunService.exportGraphs).not.toHaveBeenCalled();
      },
    );

    it("carries a tool fault raised building the context as the failure", async () => {
      const error = new TypeError("boom");

      vi.mocked(runContextService.build).mockRejectedValue(error);

      const run = await service.measureWorkspace({}, "/workspace");

      expect(run.failure).toStrictEqual({ error });
      expect(run.rejection).toBeUndefined();
    });

    it("builds a write context once and hands it to both passes", async () => {
      selectMode({ checksBoundaries: true, writes: true });

      await service.measureWorkspace({ directory: "/elsewhere" }, "/workspace");

      expect(runContextService.build).toHaveBeenCalledExactlyOnceWith({
        configuration: "codependix.config.ts",
        mode: "write",
        options: { directory: "/elsewhere" },
        workingDirectory: "/elsewhere",
      });
      expect(graphRunService.exportGraphs).toHaveBeenCalledTimes(1);
      expect(boundaryCheckService.judgeBoundaries).toHaveBeenCalledTimes(1);
    });

    it("resolves the directory against the working directory", async () => {
      await service.measureWorkspace({ directory: "packages" }, "/workspace");

      expect(runContextService.build).toHaveBeenCalledWith(
        expect.objectContaining({ workingDirectory: "/workspace/packages" }),
      );
    });

    it("builds a check-mode context when the run writes nothing", async () => {
      selectMode({ checksReports: true, writes: false });

      await service.measureWorkspace({}, "/workspace");

      expect(runContextService.build).toHaveBeenCalledWith({
        configuration: "codependix.config.ts",
        mode: "check",
        options: {},
        workingDirectory: "/workspace",
      });
    });

    it("hands the graph-type toggles and dependency closure to the context", async () => {
      await service.measureWorkspace(
        { dependencies: false, fileImports: false },
        "/workspace",
      );

      expect(runContextService.build).toHaveBeenCalledWith(
        expect.objectContaining({
          options: { dependencies: false, fileImports: false },
        }),
      );
    });

    it("runs no export when only boundaries are checked", async () => {
      selectMode({ checksBoundaries: true, writes: false });

      const run = await service.measureWorkspace(
        { check: "boundaries" },
        "/workspace",
      );

      expect(graphRunService.exportGraphs).not.toHaveBeenCalled();
      expect(run.exportRun).toBeUndefined();
      expect(run.boundaryOutcome).toStrictEqual({
        failures: [],
        judgedLevels: ["nxProjects"],
        judgedProjects: [],
        unjudgedLevels: [],
        violations: [],
      });
    });

    it("judges no boundary when only exports are checked", async () => {
      selectMode({ checksReports: true, writes: false });

      const run = await service.measureWorkspace(
        { check: "reports" },
        "/workspace",
      );

      expect(boundaryCheckService.judgeBoundaries).not.toHaveBeenCalled();
      expect(run.boundaryOutcome).toBeUndefined();
      expect(run.exportRun).toStrictEqual(buildMeasureRun());
    });

    it("carries the unmatched selection and the judged projects", async () => {
      vi.mocked(runContextService.build).mockResolvedValue(
        buildContext(["b", "a"]),
      );
      vi.mocked(runContextService.findUnmatchedSelection).mockReturnValue({
        projects: ["typo"],
        tags: [],
      });

      const run = await service.measureWorkspace({}, "/workspace");

      expect(run.unmatched).toStrictEqual({ projects: ["typo"], tags: [] });
      expect(run.selectedProjects.map((project) => project.name)).toStrictEqual(
        ["b", "a"],
      );
    });

    it("rejects a refused --include, keeping nothing else", async () => {
      const error = new InputError("--include overrides nothing declared.");

      vi.mocked(runContextService.build).mockRejectedValue(error);

      const run = await service.measureWorkspace(
        { include: ["a/**"] },
        "/workspace",
      );

      expect(run.rejection).toStrictEqual({
        kind: "command-line",
        reasons: ["--include overrides nothing declared."],
      });
      expect(run.failure).toBeUndefined();
      expect(run.unmatched).toBeUndefined();
      expect(graphRunService.exportGraphs).not.toHaveBeenCalled();
    });

    it("keeps what ran before a pass threw", async () => {
      selectMode({ checksBoundaries: true, writes: true });
      vi.mocked(boundaryCheckService.judgeBoundaries).mockRejectedValue("boom");

      const run = await service.measureWorkspace({}, "/workspace");

      expect(run.failure).toStrictEqual({ error: "boom" });
      expect(run.exportRun).toStrictEqual(buildMeasureRun());
      expect(run.unmatched).toStrictEqual({ projects: [], tags: [] });
    });

    it("prints and writes the combined output whenever the export pass ran", async () => {
      const graphs = {
        nxProjects: { json: { projectNames: [] }, markdown: "```mermaid\n```" },
      };

      vi.mocked(graphRunService.exportGraphs).mockResolvedValue(
        buildMeasureRun(graphs),
      );

      await service.measureWorkspace(
        { jsonOutput: "combined.json", markdownOutput: "combined.md" },
        "/workspace",
      );

      expect(
        combinedOutputService.writeCombined,
      ).toHaveBeenCalledExactlyOnceWith({
        boundaries: undefined,
        description: "The graphs, by codependix.",
        format: "markdown",
        graphs,
        jsonOutputPath: "combined.json",
        markdownOutputPath: "combined.md",
        workingDirectory: "/workspace",
      });
    });

    it("never prints combined output for a boundaries-only run that asked for none", async () => {
      selectMode({ checksBoundaries: true, writes: false });
      vi.mocked(boundaryCheckService.judgeBoundaries).mockResolvedValue(
        FAILING_OUTCOME,
      );

      await service.measureWorkspace({ check: "boundaries" }, "/workspace");

      expect(combinedOutputService.writeCombined).not.toHaveBeenCalled();
    });

    it("prints a boundaries-only run's findings when --format was given", async () => {
      selectMode({ checksBoundaries: true, writes: false });
      vi.mocked(runContextService.build).mockResolvedValue(
        buildContext(["b", "a"]),
      );
      vi.mocked(combinedOutputService.resolveFormat).mockReturnValue({
        errors: [],
        format: "json",
      });
      vi.mocked(boundaryCheckService.judgeBoundaries).mockResolvedValue(
        FAILING_OUTCOME,
      );

      await service.measureWorkspace(
        { check: "boundaries", format: "json" },
        "/workspace",
      );

      expect(
        combinedOutputService.writeCombined,
      ).toHaveBeenCalledExactlyOnceWith({
        boundaries: { judgedProjects: ["b", "a"], outcome: FAILING_OUTCOME },
        description: "The graphs, by codependix.",
        format: "json",
        graphs: {},
        jsonOutputPath: undefined,
        markdownOutputPath: undefined,
        workingDirectory: "/workspace",
      });
    });

    it.each([
      ["--json-output", { jsonOutput: "boundaries.json" }],
      ["--markdown-output", { markdownOutput: "boundaries.md" }],
    ])(
      "prints a boundaries-only run's findings when %s was given",
      async (_flag, flag) => {
        selectMode({ checksBoundaries: true, writes: false });
        vi.mocked(boundaryCheckService.judgeBoundaries).mockResolvedValue(
          FAILING_OUTCOME,
        );

        await service.measureWorkspace(
          { check: "boundaries", ...flag },
          "/workspace",
        );

        expect(combinedOutputService.writeCombined).toHaveBeenCalledTimes(1);
      },
    );

    it("carries the boundaries and the exports in one combined document", async () => {
      selectMode({ checksBoundaries: true, writes: true });
      vi.mocked(runContextService.build).mockResolvedValue(
        buildContext(["b", "a"]),
      );
      vi.mocked(boundaryCheckService.judgeBoundaries).mockResolvedValue(
        FAILING_OUTCOME,
      );
      vi.mocked(graphRunService.exportGraphs).mockResolvedValue(
        buildMeasureRun({ nxProjects: { json: {}, markdown: "diagram" } }),
      );

      await service.measureWorkspace({ format: "json" }, "/workspace");

      expect(
        combinedOutputService.writeCombined,
      ).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          boundaries: { judgedProjects: ["b", "a"], outcome: FAILING_OUTCOME },
          graphs: { nxProjects: { json: {}, markdown: "diagram" } },
        }),
      );
    });

    it("leaves the boundaries out of an export run that asked for no output", async () => {
      selectMode({ checksBoundaries: true, writes: true });
      vi.mocked(boundaryCheckService.judgeBoundaries).mockResolvedValue(
        FAILING_OUTCOME,
      );
      vi.mocked(graphRunService.exportGraphs).mockResolvedValue(
        buildMeasureRun({ nxProjects: { json: {}, markdown: "diagram" } }),
      );

      await service.measureWorkspace({}, "/workspace");

      expect(
        combinedOutputService.writeCombined,
      ).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ boundaries: undefined }),
      );
    });
  });

  describe("findPath", () => {
    beforeEach(() => {
      vi.mocked(pathReportService.resolveFormat).mockImplementation((format) =>
        format === "invalid-fmt"
          ? { errors: ["--format does not accept it."], format: "markdown" }
          : { errors: [], format: "markdown" },
      );
      vi.mocked(pathReportService.render).mockReturnValue("`app` → `lib`");
    });

    it("rejects when fewer than two positional arguments are passed", async () => {
      const run = await service.findPath(["only-one"], {}, "/workspace");

      expect(run.rejection).toStrictEqual({
        kind: "command-line",
        reasons: [PATH_MISSING_ARGUMENTS_ERROR],
      });
      expect(run.content).toBeUndefined();
    });

    it("rejects when the format is invalid", async () => {
      const run = await service.findPath(
        ["a", "b"],
        { format: "invalid-fmt" },
        "/workspace",
      );

      expect(run.rejection).toStrictEqual({
        kind: "command-line",
        reasons: ["--format does not accept it."],
      });
      expect(runContextService.build).not.toHaveBeenCalled();
    });

    it("queries a check-mode context and renders the report", async () => {
      const context = buildContext();
      const results = { nxProjects: { from: "app", path: ["app"], to: "lib" } };

      vi.mocked(runContextService.build).mockResolvedValue(context);
      vi.mocked(pathQueryService.query).mockResolvedValue(results);

      const run = await service.findPath(
        ["app", "lib"],
        { config: "named.config.ts", directory: "packages" },
        "/workspace",
      );

      expect(
        configurationService.requireConfigurationPath,
      ).toHaveBeenCalledWith("named.config.ts", "`--config` flag");
      expect(runContextService.build).toHaveBeenCalledWith({
        configuration: "codependix.config.ts",
        mode: "check",
        options: { config: "named.config.ts", directory: "packages" },
        workingDirectory: "/workspace/packages",
      });
      expect(pathQueryService.query).toHaveBeenCalledWith({
        context,
        from: "app",
        to: "lib",
      });
      expect(pathReportService.render).toHaveBeenCalledWith({
        format: "markdown",
        results,
      });
      expect(run).toStrictEqual({
        content: "`app` → `lib`",
        rejection: undefined,
      });
    });

    it.each(REFUSALS)(
      "rejects with a $kind rejection when $name is raised for the configuration path",
      async ({ build, kind }) => {
        const error = build();

        vi.mocked(
          configurationService.requireConfigurationPath,
        ).mockImplementation(() => {
          throw error;
        });

        const run = await service.findPath(["app", "lib"], {}, "/workspace");

        expect(run).toStrictEqual({
          content: undefined,
          rejection: { kind, reasons: [error.message] },
        });
        expect(runContextService.build).not.toHaveBeenCalled();
      },
    );

    it.each(REFUSALS)(
      "rejects with a $kind rejection when $name is raised building the context",
      async ({ build, kind }) => {
        const error = build();

        vi.mocked(runContextService.build).mockRejectedValue(error);

        const run = await service.findPath(["app", "lib"], {}, "/workspace");

        expect(run).toStrictEqual({
          content: undefined,
          rejection: { kind, reasons: [error.message] },
        });
        expect(pathQueryService.query).not.toHaveBeenCalled();
      },
    );

    it("throws a tool fault raised building the context", async () => {
      const error = new TypeError("Failed query");

      vi.mocked(runContextService.build).mockRejectedValue(error);

      await expect(
        service.findPath(["app", "lib"], {}, "/workspace"),
      ).rejects.toBe(error);
    });
  });
});
