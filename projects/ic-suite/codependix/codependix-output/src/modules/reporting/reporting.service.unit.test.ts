import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { captureExitCode } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundaryOutcomeReportService } from "../boundary-report/boundary-outcome-report.service";
import { BoundaryReportService } from "../boundary-report/boundary-report.service";

import { ReportingService } from "./reporting.service";

import type {
  BoundaryCheckFailure,
  BoundaryViolation,
  JudgedBoundaryFinding,
} from "../boundary-report/boundary-report.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { GraphRunOutcome } from "@codependix/interface";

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

const FAILURE: JudgedBoundaryFinding<BoundaryCheckFailure> = {
  error: "Cannot access 'Word' before initialization",
  level: "nestjsModules",
  projects: ["lexico-cli"],
  verdict: "fail",
};

/** The projects the findings above are charged to, judged by the run. */
const JUDGED_PROJECTS = ["a", "b", "lexico-cli", "lexico-db"];

const OPTIONS = {
  providers: [
    BoundaryOutcomeReportService,
    { provide: BoundaryReportService, useValue: new BoundaryReportService() },
  ],
};

describe(ReportingService, () => {
  let readExitCode: () => typeof process.exitCode;
  let service: ReportingService;
  let loggerService: BuiltTestingModule<unknown>["logger"];

  beforeAll(async () => {
    ({ instance: service, logger: loggerService } = await buildTestingModule(
      ReportingService,
      OPTIONS,
    ));
  });

  beforeEach(() => {
    vi.clearAllMocks();
    readExitCode = captureExitCode();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ReportingService, OPTIONS);

    expect(instance).toBeInstanceOf(ReportingService);
  });

  it("sets its own logger context", async () => {
    await expectLoggerContext(ReportingService, OPTIONS);
  });

  describe("reportBoundaries", () => {
    it("passes with no failures and no violations", () => {
      expect(
        service.reportBoundaries(
          { failures: [], violations: [] },
          JUDGED_PROJECTS,
        ),
      ).toBe(true);
      expect(loggerService.error).not.toHaveBeenCalled();
    });

    it("logs and fails on a failure charged to a judged project", () => {
      const passed = service.reportBoundaries(
        {
          failures: [FAILURE],
          violations: [],
        },
        JUDGED_PROJECTS,
      );

      expect(passed).toBe(false);
      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        {
          failures: [
            "nestjsModules lexico-cli: Cannot access 'Word' before initialization",
          ],
        },
      );
    });

    // D3: the container that cannot boot fails, and the line names the
    // dependency owning the class it failed on.
    it("names the project owning the code a failure broke on", () => {
      service.reportBoundaries(
        {
          failures: [{ ...FAILURE, ownerProject: "lexico-db" }],
          violations: [],
        },
        JUDGED_PROJECTS,
      );

      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        {
          failures: [
            "nestjsModules lexico-cli: Cannot access 'Word' before initialization (failed in code owned by lexico-db)",
          ],
        },
      );
    });

    it("passes on findings that are only notes, warning about each", () => {
      const passed = service.reportBoundaries(
        {
          failures: [{ ...FAILURE, projects: ["lexico-db"], verdict: "note" }],
          violations: [{ ...VIOLATION, projects: ["b"], verdict: "note" }],
        },
        JUDGED_PROJECTS,
      );

      expect(passed).toBe(true);
      expect(loggerService.error).not.toHaveBeenCalled();
      expect(loggerService.warn).toHaveBeenCalledWith(
        "🕸️ Found codependix boundary findings in dependencies, not failing",
        undefined,
        {
          failures: [
            "nestjsModules in dependency lexico-db, not failing: Cannot access 'Word' before initialization",
          ],
          violations: [
            "nxProjects in dependency b, not failing: layers: a must not depend on b.",
          ],
        },
      );
    });

    it("fails on a judged violation and still warns about a note beside it", () => {
      const passed = service.reportBoundaries(
        {
          failures: [],
          violations: [
            VIOLATION,
            { ...VIOLATION, projects: ["b"], verdict: "note" },
          ],
        },
        JUDGED_PROJECTS,
      );

      expect(passed).toBe(false);
      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Found codependix boundary violations",
        undefined,
        {
          summary: "1 boundary violation across 1 rule.",
          violations: ["nxProjects a: layers: a must not depend on b."],
        },
      );
      expect(loggerService.warn).toHaveBeenCalledTimes(1);
    });

    it("logs and fails on a boundary violation, rendered through BoundaryReportService", () => {
      const passed = service.reportBoundaries(
        {
          failures: [],
          violations: [VIOLATION],
        },
        JUDGED_PROJECTS,
      );

      expect(passed).toBe(false);
      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Found codependix boundary violations",
        undefined,
        {
          summary: "1 boundary violation across 1 rule.",
          violations: ["nxProjects a: layers: a must not depend on b."],
        },
      );
    });
  });

  describe("reportBoundaries for a workspace-wide failure", () => {
    // Naming every project of a run with no selection prints the workspace.
    it("counts a failure charged to every judged project instead of naming them", () => {
      service.reportBoundaries(
        {
          failures: [
            {
              ...FAILURE,
              error: "Cannot build the Nx graph",
              level: "nxProjects",
              projects: ["a", "b", "c"],
            },
          ],
          violations: [],
        },
        ["c", "b", "a"],
      );

      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        {
          failures: [
            "nxProjects all 3 judged projects: Cannot build the Nx graph",
          ],
        },
      );
    });
  });

  describe("reportUnmatchedSelection", () => {
    it("stays quiet when every entry matched a project", () => {
      service.reportUnmatchedSelection({ projects: [], tags: [] });

      expect(loggerService.warn).not.toHaveBeenCalled();
    });

    it("warns naming every project pattern and tag that matched nothing", () => {
      service.reportUnmatchedSelection({
        projects: ["typo", "other-typo"],
        tags: ["scope:nothing"],
      });

      expect(loggerService.warn).toHaveBeenCalledWith(
        "🕸️ Ignored selection entries that matched no project",
        undefined,
        {
          hint: "check the spelling — the run judged only the entries that matched",
          projects: ["typo", "other-typo"],
          tags: ["scope:nothing"],
        },
      );
    });

    it("leaves out the kind of entry that matched everything", () => {
      service.reportUnmatchedSelection({ projects: ["typo"], tags: [] });

      expect(loggerService.warn).toHaveBeenCalledWith(
        "🕸️ Ignored selection entries that matched no project",
        undefined,
        {
          hint: "check the spelling — the run judged only the entries that matched",
          projects: ["typo"],
        },
      );
    });

    it("never fails the run", () => {
      service.reportUnmatchedSelection({ projects: ["typo"], tags: [] });

      expect(readExitCode() ?? 0).toBe(0);
    });
  });

  describe("reportEmptySelection", () => {
    it("stays quiet when at least one project was selected", () => {
      service.reportEmptySelection(1, {});

      expect(loggerService.warn).not.toHaveBeenCalled();
    });

    it("points at include when nothing was selected on the command line", () => {
      service.reportEmptySelection(0, {});

      expect(loggerService.warn).toHaveBeenCalledWith(
        "🕸️ Selected no project to export",
        undefined,
        {
          hint: "name the projects that participate in the configuration's include list",
        },
      );
    });

    it.each([{ projects: "a" }, { tags: "scope:a" }])(
      "does not point at include under the selection %o, which ignores it",
      (selection) => {
        service.reportEmptySelection(0, selection);

        expect(loggerService.warn).toHaveBeenCalledWith(
          "🕸️ Selected no project to export",
          undefined,
          {
            hint: "the selected projects have no export configured or are excluded; the workspace's files are written only without --projects or --tags",
          },
        );
      },
    );
  });

  describe("reportFailure", () => {
    it("reports any other Error as a failed run", () => {
      service.reportFailure(new Error("boom"));

      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        { reason: "boom" },
      );
      expect(readExitCode()).toBe(1);
    });

    it("reports a non-Error rejection as its string form", () => {
      service.reportFailure("boom");

      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        { reason: "boom" },
      );
    });
  });

  describe("reportRejection", () => {
    it("reports a command-line rejection with every reason and fails the run", () => {
      service.reportRejection({
        kind: "command-line",
        reasons: ["first", "second"],
      });

      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Rejected the command line",
        undefined,
        { reasons: ["first", "second"] },
      );
      expect(readExitCode()).toBe(1);
    });

    it("reports a configuration rejection as a failed run and fails it", () => {
      service.reportRejection({
        kind: "configuration",
        reasons: ["Configuration file not found: a.ts"],
      });

      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        { reason: "Configuration file not found: a.ts" },
      );
      expect(readExitCode()).toBe(1);
    });
  });

  describe("reportOutcome", () => {
    it("passes when nothing failed and nothing is stale", () => {
      expect(service.reportOutcome({ failures: [], results: [] })).toBe(true);
    });

    it("logs and fails on a project failure", () => {
      const passed = service.reportOutcome({
        failures: [{ error: "boom", projectName: "codependix-nestjs" }],
        results: [],
      });

      expect(passed).toBe(false);
      expect(loggerService.error).toHaveBeenCalledWith(
        "💥 Failed running codependix",
        undefined,
        { failures: [{ error: "boom", projectName: "codependix-nestjs" }] },
      );
    });

    it("logs and fails on a stale export", () => {
      const passed = service.reportOutcome({
        failures: [],
        results: [
          {
            isCurrent: false,
            projectName: "codependix-nx",
            staleExports: [
              {
                anchor: undefined,
                difference: "graph",
                path: "codependix-nx.json",
              },
            ],
            stalePaths: ["codependix-nx.json"],
          },
        ],
      });

      expect(passed).toBe(false);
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
    });

    it("deduplicates stale projects appearing across multiple graph types", () => {
      const passed = service.reportOutcome({
        failures: [],
        results: [
          {
            isCurrent: false,
            projectName: "atlas-service",
            staleExports: [
              {
                anchor: "codependix-nx-projects",
                difference: "graph",
                path: "README.md",
              },
            ],
            stalePaths: ["README.md"],
          },
          {
            isCurrent: false,
            projectName: "atlas-service",
            staleExports: [
              {
                anchor: undefined,
                difference: "formatting",
                path: "codependix-imports-graph.json",
              },
            ],
            stalePaths: ["codependix-imports-graph.json"],
          },
          {
            isCurrent: false,
            projectName: "atlas-core",
            staleExports: [
              {
                anchor: "codependix-nx-projects",
                difference: "graph",
                path: "README.md",
              },
            ],
            stalePaths: ["README.md"],
          },
        ],
      });

      expect(passed).toBe(false);
      expect(loggerService.error).toHaveBeenCalledWith(
        "🕸️ Found stale codependix exports",
        undefined,
        {
          exports: [
            {
              anchor: "codependix-nx-projects",
              difference: "graph",
              path: "README.md",
              project: "atlas-service",
            },
            {
              anchor: undefined,
              difference: "formatting",
              path: "codependix-imports-graph.json",
              project: "atlas-service",
            },
            {
              anchor: "codependix-nx-projects",
              difference: "graph",
              path: "README.md",
              project: "atlas-core",
            },
          ],
          projects: ["atlas-service", "atlas-core"],
        },
      );
    });
  });

  describe("reportPassOutcomes", () => {
    const CURRENT_RUN: { outcome: GraphRunOutcome } = {
      outcome: { failures: [], results: [] },
    };

    it("passes when neither pass ran at all", () => {
      expect(
        service.reportPassOutcomes({
          boundaryOutcome: undefined,
          exportRun: undefined,
          selectedProjects: JUDGED_PROJECTS.map((name) => ({ name })),
        }),
      ).toBe(true);
    });

    it("fails when the export pass reports a stale export", () => {
      const passed = service.reportPassOutcomes({
        boundaryOutcome: undefined,
        exportRun: {
          outcome: {
            failures: [],
            results: [
              {
                isCurrent: false,
                projectName: "a",
                staleExports: [
                  { anchor: undefined, difference: "graph", path: "a" },
                ],
                stalePaths: ["a"],
              },
            ],
          },
        },
        selectedProjects: JUDGED_PROJECTS.map((name) => ({ name })),
      });

      expect(passed).toBe(false);
    });

    it("fails when the boundary pass reports a violation, even with a passing export pass", () => {
      const passed = service.reportPassOutcomes({
        boundaryOutcome: {
          failures: [],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [VIOLATION],
        },
        exportRun: CURRENT_RUN,
        selectedProjects: JUDGED_PROJECTS.map((name) => ({ name })),
      });

      expect(passed).toBe(false);
    });

    it("passes when both passes ran and both are clean", () => {
      const passed = service.reportPassOutcomes({
        boundaryOutcome: {
          failures: [],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [],
        },
        exportRun: CURRENT_RUN,
        selectedProjects: JUDGED_PROJECTS.map((name) => ({ name })),
      });

      expect(passed).toBe(true);
    });
  });

  describe("reportSuccess", () => {
    it("logs nothing for a pass that did not run", () => {
      service.reportSuccess({
        boundaryOutcome: undefined,
        exportOutcome: undefined,
      });

      expect(loggerService.info).not.toHaveBeenCalled();
    });

    it("logs the export pass's own project count", () => {
      const exportOutcome: GraphRunOutcome = {
        failures: [],
        results: [
          {
            isCurrent: true,
            projectName: "codependix-nx",
            staleExports: [],
            stalePaths: [],
          },
        ],
      };

      service.reportSuccess({ boundaryOutcome: undefined, exportOutcome });

      expect(loggerService.info).toHaveBeenCalledWith(
        "🕸️ Verified every configured codependix export is current",
        undefined,
        { projects: 1 },
      );
    });

    it.each([
      {
        details: {
          hint: "no selected project has a graph at the unjudged levels",
          judged: ["nxProjects"],
          unjudged: ["python"],
        },
        judgedLevels: ["nxProjects" as const],
        judgedProjects: [],
        unjudgedLevels: ["python" as const],
      },
      {
        details: {
          hint: "declare a rule under boundaries for a graph type the run includes",
          judged: [],
          unjudged: [],
        },
        judgedLevels: [],
        judgedProjects: [],
        unjudgedLevels: [],
      },
    ])(
      "never says every boundary holds when it judged $judgedLevels and not $unjudgedLevels",
      ({ details, judgedLevels, unjudgedLevels }) => {
        service.reportSuccess({
          boundaryOutcome: {
            failures: [],
            judgedLevels,
            judgedProjects: [],
            unjudgedLevels,
            violations: [],
          },
          exportOutcome: undefined,
        });

        expect(loggerService.info).not.toHaveBeenCalled();
        expect(loggerService.warn).toHaveBeenCalledExactlyOnceWith(
          judgedLevels.length === 0
            ? "🕸️ Judged no codependix boundary"
            : "🕸️ Verified codependix boundaries at some levels alone",
          undefined,
          details,
        );
      },
    );

    it("logs that the boundary pass held", () => {
      service.reportSuccess({
        boundaryOutcome: {
          failures: [],
          judgedLevels: ["nxProjects"],
          judgedProjects: [],
          unjudgedLevels: [],
          violations: [],
        },
        exportOutcome: undefined,
      });

      expect(loggerService.info).toHaveBeenCalledWith(
        "🕸️ Verified every declared codependix boundary holds",
      );
    });
  });
});
