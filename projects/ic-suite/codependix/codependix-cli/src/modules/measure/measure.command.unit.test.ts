import { RunService } from "@codependix/core";
import { ConfigurationService } from "@codependix/input";
import {
  BoundaryOutcomeReportService,
  BoundaryReportService,
  ReportingService,
} from "@codependix/output";
import { createMock } from "@golevelup/ts-vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MeasureCommand } from "./measure.command";

import type { LoggerService } from "@codebase/observability";
import type { MeasureRun } from "@codependix/core";
import type {
  GraphRunOutcome,
  MeasureCommandOptions,
} from "@codependix/interface";
import type {
  BoundaryCheckOutcome,
  BoundaryViolation,
  JudgedBoundaryFinding,
} from "@codependix/output";

/** Builds what `RunService.measureWorkspace` resolves: a run that found nothing, unless a test names it. */
function buildRun(overrides: Partial<MeasureRun> = {}): MeasureRun {
  return {
    boundaryOutcome: undefined,
    exportRun: undefined,
    failure: undefined,
    rejection: undefined,
    selectedProjects: [],
    unmatched: { projects: [], tags: [] },
    ...overrides,
  };
}

/** Wraps an outcome as the export pass's result. */
function exportRunOf(outcome: GraphRunOutcome): MeasureRun["exportRun"] {
  return { combinedGraphs: {}, outcome };
}

const STALE_OUTCOME: GraphRunOutcome = {
  failures: [],
  results: [
    {
      isCurrent: false,
      projectName: "codependix-nx",
      staleExports: [
        { anchor: undefined, difference: "graph", path: "codependix-nx.json" },
      ],
      stalePaths: ["codependix-nx.json"],
    },
  ],
};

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

describe(MeasureCommand, () => {
  let readExitCode: () => typeof process.exitCode;
  let configurationService: ConfigurationService;
  let loggerService: LoggerService;
  let runService: RunService;

  /**
   * Builds a command over freshly mocked collaborators. `reportingService` is real, built over the
   * mocked logger, so assertions on what the run logged still hold.
   */
  function buildCommand(): MeasureCommand {
    const boundaryReportService = new BoundaryReportService();

    return new MeasureCommand(
      configurationService,
      loggerService,
      new ReportingService(
        new BoundaryOutcomeReportService(boundaryReportService),
        boundaryReportService,
        loggerService,
      ),
      runService,
    );
  }

  /** Runs a freshly built command with the given options. */
  async function run(options: MeasureCommandOptions = {}): Promise<void> {
    await buildCommand().run([], options);
  }

  /** Hands the command the run the service resolves. */
  function resolveRun(overrides: Partial<MeasureRun> = {}): void {
    vi.mocked(runService.measureWorkspace).mockResolvedValue(
      buildRun(overrides),
    );
  }

  beforeEach(() => {
    readExitCode = captureExitCode();
    configurationService = createMock<ConfigurationService>();
    loggerService = createMock<LoggerService>();
    runService = createMock<RunService>();
    resolveRun();
    vi.mocked(configurationService.parseOptionalOption).mockImplementation(
      (value) => value,
    );
  });

  it("words an empty selection's hint for the command line's selection", async () => {
    resolveRun({ exportRun: exportRunOf({ failures: [], results: [] }) });

    await run({ projects: "a" });

    expect(loggerService.warn).toHaveBeenCalledWith(
      "🕸️ Selected no project to export",
      undefined,
      { hint: expect.stringContaining("--projects") as unknown },
    );
  });

  it("refuses an argument, which it has none of, before running", async () => {
    await buildCommand().run(["reports"], { check: "boundaries" });

    expect(readExitCode()).toBe(1);
    expect(loggerService.error).toHaveBeenCalledWith(
      "🕸️ Rejected the command line",
      undefined,
      {
        reasons: [
          "measure takes no arguments, so reports is refused. Name projects with --projects.",
        ],
      },
    );
    expect(runService.measureWorkspace).not.toHaveBeenCalled();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MeasureCommand, {
      mocks: [ConfigurationService, ReportingService, RunService],
    });

    expect(instance).toBeInstanceOf(MeasureCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(MeasureCommand, {
      mocks: [ConfigurationService, ReportingService, RunService],
    });
  });

  it("runs the service for the process's working directory", async () => {
    await run({ write: true });

    expect(runService.measureWorkspace).toHaveBeenCalledExactlyOnceWith(
      { write: true },
      process.cwd(),
    );
    expect(readExitCode() ?? 0).toBe(0);
  });

  describe("an empty project selection", () => {
    // Nothing else catches it: --check boundaries judges every project
    // regardless of include, so the gate stays green while exports go silent.
    it("warns when no project was selected", async () => {
      resolveRun({ exportRun: exportRunOf({ failures: [], results: [] }) });

      await run({ write: true });

      expect(loggerService.warn).toHaveBeenCalledWith(
        "🕸️ Selected no project to export",
        undefined,
        expect.objectContaining({ hint: expect.any(String) as unknown }),
      );
    });

    it("stays quiet when projects were selected", async () => {
      resolveRun({
        exportRun: exportRunOf({
          failures: [],
          results: [
            {
              isCurrent: true,
              projectName: "atlas-service",
              staleExports: [],
              stalePaths: [],
            },
          ],
        }),
      });

      await run({ write: true });

      expect(loggerService.warn).not.toHaveBeenCalled();
    });

    // The boundary gate reads no include, so an empty one says nothing there.
    it("stays quiet on a boundaries-only run", async () => {
      resolveRun({
        boundaryOutcome: {
          failures: [],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [],
        },
      });

      await run({ check: "boundaries" });

      expect(loggerService.warn).not.toHaveBeenCalled();
    });
  });

  describe("a selection matching only in part", () => {
    // The names that did match were judged, so the run is no worse for it.
    it("warns naming each unmatched entry and leaves the exit code alone", async () => {
      resolveRun({
        boundaryOutcome: {
          failures: [],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [],
        },
        unmatched: { projects: ["typo"], tags: ["scope:nothing"] },
      });

      await run({ check: "boundaries", projects: "widgets,typo" });

      expect(loggerService.warn).toHaveBeenCalledWith(
        "🕸️ Ignored selection entries that matched no project",
        undefined,
        {
          hint: "check the spelling — the run judged only the entries that matched",
          projects: ["typo"],
          tags: ["scope:nothing"],
        },
      );
      expect(readExitCode() ?? 0).toBe(0);
    });
  });

  describe("a rejected command line", () => {
    it("logs every reason and fails", async () => {
      resolveRun({
        rejection: {
          kind: "command-line",
          reasons: ["--check needs a value.", '--format does not accept "x".'],
        },
      });

      await run({ check: true });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Rejected the command line",
        undefined,
        {
          reasons: ["--check needs a value.", '--format does not accept "x".'],
        },
      );
    });

    it("reports a configuration rejection as a failed run", async () => {
      resolveRun({
        rejection: {
          kind: "configuration",
          reasons: ["Configuration file not found: missing.config.ts"],
        },
      });

      await run({ config: "missing.config.ts", write: true });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledExactlyOnceWith(
        "💥 Failed running codependix",
        undefined,
        { reason: "Configuration file not found: missing.config.ts" },
      );
    });

    it("reports a refused --include as a rejected command line", async () => {
      resolveRun({
        rejection: {
          kind: "command-line",
          reasons: ["--include overrides nothing declared."],
        },
      });

      await run({ include: ["applications/**"], write: true });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Rejected the command line",
        undefined,
        { reasons: ["--include overrides nothing declared."] },
      );
    });
  });

  describe("a failed run", () => {
    it("reports anything else the run carried as a failed run", async () => {
      resolveRun({ failure: { error: new Error("boom") } });

      await run({ write: true });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        { reason: "boom" },
      );
    });

    it("reports a failure that came before any selection was read", async () => {
      resolveRun({
        failure: { error: new Error("boom") },
        unmatched: undefined,
      });

      await run({ write: true });

      expect(readExitCode()).toBe(1);
      expect(loggerService.warn).not.toHaveBeenCalled();
    });

    it("reports a non-Error rejection as its string form", async () => {
      resolveRun({ failure: { error: "boom" } });

      await run({ write: true });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        { reason: "boom" },
      );
    });

    it("still warns about what ran before the failure", async () => {
      resolveRun({
        exportRun: exportRunOf({ failures: [], results: [] }),
        failure: { error: new Error("boom") },
        unmatched: { projects: ["typo"], tags: [] },
      });

      await run({ write: true });

      const warn = vi.mocked(loggerService.warn);
      const error = vi.mocked(loggerService.error);
      const [unmatchedWarn, emptyWarn] = warn.mock.invocationCallOrder;
      const [failureError] = error.mock.invocationCallOrder;

      expect(warn.mock.calls.map(([message]) => message)).toStrictEqual([
        "🕸️ Ignored selection entries that matched no project",
        "🕸️ Selected no project to export",
      ]);
      expect(error).toHaveBeenCalledTimes(1);
      expect(unmatchedWarn).toBeLessThan(emptyWarn ?? 0);
      expect(emptyWarn).toBeLessThan(failureError ?? 0);
    });
  });

  describe("the passes it weighs", () => {
    it("verifies a boundary pass that found nothing", async () => {
      resolveRun({
        boundaryOutcome: {
          failures: [],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [],
        },
      });

      await run({ check: "boundaries" });

      expect(readExitCode() ?? 0).toBe(0);
      expect(loggerService.info).toHaveBeenCalledWith(
        "🕸️ Verified every declared codependix boundary holds",
      );
    });

    it("verifies an export pass that found nothing stale", async () => {
      resolveRun({ exportRun: exportRunOf({ failures: [], results: [] }) });

      await run({ check: "reports" });

      expect(readExitCode() ?? 0).toBe(0);
      expect(loggerService.info).toHaveBeenCalledWith(
        "🕸️ Verified every configured codependix export is current",
        undefined,
        { projects: 0 },
      );
    });

    it("fails in check mode when a result is stale", async () => {
      resolveRun({ exportRun: exportRunOf(STALE_OUTCOME) });

      await run({ check: "reports" });

      expect(readExitCode()).toBe(1);
    });

    it("fails and logs when a project fails, without a thrown error", async () => {
      const outcome: GraphRunOutcome = {
        failures: [{ error: "boom", projectName: "codependix-nestjs" }],
        results: [],
      };

      resolveRun({ exportRun: exportRunOf(outcome) });

      await run({ write: true });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        { failures: outcome.failures },
      );
    });

    it("fails and names every boundary violation it found", async () => {
      const outcome: BoundaryCheckOutcome = {
        failures: [],
        judgedLevels: ["nxProjects"],
        judgedProjects: [],
        unjudgedLevels: [],
        violations: [VIOLATION],
      };

      resolveRun({ boundaryOutcome: outcome });

      await run({ check: "boundaries" });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Found codependix boundary violations",
        undefined,
        {
          summary: "1 boundary violation across 1 rule.",
          violations: ["nxProjects a: layers: a must not depend on b."],
        },
      );
    });

    it("fails and logs a project whose graph could not be judged", async () => {
      resolveRun({
        boundaryOutcome: {
          failures: [
            {
              error: "boom",
              level: "nestjsModules",
              projects: ["lexico"],
              verdict: "fail",
            },
          ],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [],
        },
      });

      await run({ check: "boundaries" });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        { failures: ["nestjsModules lexico: boom"] },
      );
    });

    it("reports a stale export and a broken boundary in the same run", async () => {
      resolveRun({
        boundaryOutcome: {
          failures: [],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [VIOLATION],
        },
        exportRun: exportRunOf(STALE_OUTCOME),
      });

      await run({ check: "boundaries", write: true });

      expect(readExitCode()).toBe(1);
      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Found stale codependix exports",
        undefined,
        {
          exports: [
            {
              anchor: undefined,
              difference: "graph",
              path: "codependix-nx.json",
              project: "codependix-nx",
            },
          ],
          projects: ["codependix-nx"],
        },
      );
      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Found codependix boundary violations",
        undefined,
        expect.anything(),
      );
    });

    it("judges a boundary finding only against the projects the run selected", async () => {
      resolveRun({
        boundaryOutcome: {
          failures: [],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [{ ...VIOLATION, verdict: "note" }],
        },
        selectedProjects: [{ name: "b" }],
      });

      await run({ check: "boundaries" });

      expect(readExitCode() ?? 0).toBe(0);
      expect(loggerService.warn).toHaveBeenCalledTimes(1);
    });
  });

  // Each of these asserts the hand-off, not the parsed value: the rules
  // themselves are the input service's, and are covered by its own tests.
  // Sentinels rather than realistic answers, so a parser reintroduced inline
  // here fails rather than coincidentally agreeing with the stub.

  it("hands --check through unparsed, for the configuration service to read", () => {
    expect(buildCommand().parseCheck("boundaries,reports")).toBe(
      "boundaries,reports",
    );
  });

  it("delegates --write to the configuration service", () => {
    vi.mocked(configurationService.parseFlagOption).mockReturnValue(false);

    expect(buildCommand().parseWrite(undefined)).toBe(false);
    expect(configurationService.parseFlagOption).toHaveBeenCalledWith(
      undefined,
    );
  });

  it.each([
    ["parseConfig", "  codependix.config.ts  "],
    ["parseProjects", "  lexico,caelundas  "],
    ["parseTags", "  type:package  "],
    ["parseJsonOutput", "out.json"],
    ["parseMarkdownOutput", "out.md"],
    ["parseFormat", "json"],
  ] as const)("delegates %s to the configuration service", (method, value) => {
    vi.mocked(configurationService.parseOptionalOption).mockReturnValue(
      "parsed",
    );

    expect(buildCommand()[method](value)).toBe("parsed");
    expect(configurationService.parseOptionalOption).toHaveBeenCalledWith(
      value,
    );
  });

  it("delegates --directory to the configuration service", () => {
    vi.mocked(configurationService.parsePathOption).mockReturnValue("parsed");

    expect(buildCommand().parseDirectory(undefined)).toBe("parsed");
    expect(configurationService.parsePathOption).toHaveBeenCalledWith(
      undefined,
    );
  });

  it.each([
    ["parseInclude", "applications/**"],
    ["parseExclude", "fixtures-*"],
  ] as const)(
    "delegates %s to the shared comma-delimited parser",
    (method, value) => {
      vi.mocked(configurationService.parseCommaDelimitedOption).mockReturnValue(
        [value],
      );

      expect(buildCommand()[method](value)).toStrictEqual([value]);
      expect(
        configurationService.parseCommaDelimitedOption,
      ).toHaveBeenCalledWith(value);
    },
  );

  it.each([
    ["parseDependencies", true],
    ["parseNoDependencies", false],
    ["parseFileImports", true],
    ["parseNoFileImports", false],
    ["parseNestjsModules", true],
    ["parseNoNestjsModules", false],
    ["parseNxProjects", true],
    ["parseNoNxProjects", false],
  ] as const)("delegates %s to an unconditional %s", (method, expected) => {
    expect(buildCommand()[method]()).toBe(expected);
  });
});
