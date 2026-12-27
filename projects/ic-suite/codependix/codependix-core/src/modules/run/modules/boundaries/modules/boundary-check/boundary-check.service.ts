import { Injectable } from "@nestjs/common";

import { MeasurementService } from "../../../measurement/measurement.service";
import { BoundariesService } from "../../boundaries.service";

import {
  BOUNDARY_LEVEL_ORDER,
  describeMissingProject,
  WORKSPACE_SCOPE,
} from "./boundary-check.constants";
import { BoundaryFailureService } from "./modules/boundary-failure/boundary-failure.service";
import { BoundaryGraphService } from "./modules/boundary-graph/boundary-graph.service";

import type { NxProject } from "../../../../../neighborhood/neighborhood.types";
import type { Measured } from "../../../measurement/measurement.types";
import type { BoundaryGraph } from "../../boundaries.types";
import type {
  BoundaryCheckContext,
  BoundaryLevelOutcome,
  FileImportsLevel,
  LevelCheckArguments,
} from "./boundary-check.types";
import type { FileImportGraph } from "@codependix/input";
import type {
  BoundaryVerdict,
  CodependixBoundaryLevel,
} from "@codependix/interface";
import type {
  BoundaryCheckFailure,
  BoundaryCheckOutcome,
  BoundaryViolation,
} from "@codependix/output";

/**
 * Judges every level's graph against its declared rules. A level with no rules is never built,
 * keeping the gate affordable. Writes nothing: findings go to the console and exit code, leaving
 * committed exports untouched.
 */
@Injectable()
export class BoundaryCheckService {
  // 🏗 Dependency Injection

  constructor(
    private readonly boundariesService: BoundariesService,
    private readonly boundaryFailureService: BoundaryFailureService,
    private readonly boundaryGraphService: BoundaryGraphService,
    private readonly measurementService: MeasurementService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a level is one language's file imports. */
  private isFileImports(
    level: CodependixBoundaryLevel,
  ): level is FileImportsLevel {
    return level === "python" || level === "typescript";
  }

  /** Gives every finding its verdict: `"fail"` when it charges a judged project, and `"note"` otherwise. */
  private judge<Finding extends { projects: readonly string[] }>(
    findings: readonly Finding[],
    { selectedProjects }: BoundaryCheckContext,
  ): (Finding & { verdict: BoundaryVerdict })[] {
    const judged = new Set(selectedProjects.map((project) => project.name));

    return findings.map((finding) => ({
      ...finding,
      verdict: finding.projects.some((project) => judged.has(project))
        ? "fail"
        : "note",
    }));
  }

  /** The levels at which some project was judged, or at which none was. */
  private listLevels(
    outcomes: readonly BoundaryLevelOutcome[],
    isJudged: boolean,
  ): CodependixBoundaryLevel[] {
    return outcomes
      .filter((outcome) => outcome.isJudged === isJudged)
      .map(({ level }) => level);
  }

  /** Judges every project's file-level import graph in one language. */
  private async runFileImportsLevel(
    args: LevelCheckArguments,
    level: FileImportsLevel,
  ): Promise<BoundaryLevelOutcome> {
    const { context } = args;
    return this.runProjectLevel<Measured<{ name: string }, FileImportGraph>>({
      buildGraph: (project) =>
        this.boundaryGraphService.buildFileImportsGraph(project.read(), level),
      level,
      levelArguments: args,
      listProjects: (projects) =>
        level === "python"
          ? this.measurementService.listPythonProjects(context, projects)
          : this.measurementService.listTypescriptProjects(context, projects),
    });
  }

  /** Builds one level's findings with whichever builder it needs. */
  private async runLevel(
    args: LevelCheckArguments,
  ): Promise<BoundaryLevelOutcome> {
    const { level } = args;

    if (this.isFileImports(level)) return this.runFileImportsLevel(args, level);

    return level === "nestjsModules"
      ? this.runNestjsLevel(args)
      : this.runNxLevel(args);
  }

  /** Judges every `framework:nestjs` project's module graph. */
  private async runNestjsLevel(
    args: LevelCheckArguments,
  ): Promise<BoundaryLevelOutcome> {
    return this.runProjectLevel({
      buildGraph: async (project) => {
        const { graph } = await project.read();

        return this.boundaryGraphService.buildNestjsGraph(graph);
      },
      level: "nestjsModules",
      levelArguments: args,
      listProjects: (projects: NxProject[]) =>
        this.measurementService.listNestjsProjects(args.context, projects),
    });
  }

  /**
   * Judges the whole-workspace Nx graph over the build set. A graph that cannot be built is charged
   * to every judged project.
   */
  private runNxLevel(args: LevelCheckArguments): BoundaryLevelOutcome {
    const { context, level, rules } = args;

    try {
      const graph = this.boundaryGraphService.buildNxGraph({
        projects: context.buildProjects,
        scope: WORKSPACE_SCOPE,
        workingDirectory: context.workingDirectory,
        workspaceGraph: this.measurementService.measureNxProjects(
          context,
          context.buildProjects,
        ),
      });

      return {
        failures: [],
        isJudged: true,
        level,
        violations: this.boundariesService.evaluate({ graph, rules }),
      };
    } catch (error) {
      return {
        failures: [
          this.boundaryFailureService.collect({
            error,
            graph: context.graph,
            level,
            projects: context.selectedProjects.map((project) => project.name),
            workspaceProjects: context.projects,
          }),
        ],
        isJudged: true,
        level,
        violations: [],
      };
    }
  }

  /**
   * Judges each build-set project at one level, isolating failures per project so one raise
   * does not stop the rest. A level no project of the whole workspace has a graph at fails.
   */
  private async runProjectLevel<Project extends { name: string }>(args: {
    buildGraph: (project: Project) => BoundaryGraph | Promise<BoundaryGraph>;
    level: Exclude<CodependixBoundaryLevel, "nxProjects">;
    levelArguments: LevelCheckArguments;
    listProjects: (projects: NxProject[]) => readonly Project[];
  }): Promise<BoundaryLevelOutcome> {
    const { level, listProjects } = args;
    const { context, rules } = args.levelArguments;
    const projects = listProjects(context.buildProjects);
    const failures: BoundaryCheckFailure[] = [];
    const violations: BoundaryViolation[] = [];

    if (projects.length === 0 && listProjects(context.projects).length === 0) {
      failures.push({
        error: describeMissingProject(
          level,
          context.configuration.projectTsconfigPath,
        ),
        level,
        projects: context.selectedProjects.map((project) => project.name),
      });
    }

    for (const project of projects) {
      try {
        const graph = await args.buildGraph(project);

        violations.push(...this.boundariesService.evaluate({ graph, rules }));
      } catch (error) {
        failures.push(
          this.boundaryFailureService.collect({
            error,
            graph: context.graph,
            level,
            projects: [project.name],
            workspaceProjects: context.projects,
          }),
        );
      }
    }

    return { failures, isJudged: projects.length > 0, level, violations };
  }

  // 🌎 Public Methods

  /**
   * Judges every level with rules and an enabled graph type. A level is skipped before any graph is
   * built, so `--no-nestjs-modules` boots no container.
   */
  public async judgeBoundaries(
    context: BoundaryCheckContext,
  ): Promise<BoundaryCheckOutcome> {
    const { boundaries } = context.configuration;
    const outcomes: BoundaryLevelOutcome[] = [];

    for (const level of BOUNDARY_LEVEL_ORDER) {
      // `--no-file-imports` skips both languages.
      const [graphType, rules] = this.isFileImports(level)
        ? (["fileImports", boundaries.fileImports[level]] as const)
        : ([level, boundaries[level]] as const);

      if (context.enabledGraphTypes.has(graphType) && rules.length > 0) {
        outcomes.push(await this.runLevel({ context, level, rules }));
      }
    }

    return {
      failures: this.judge(
        outcomes.flatMap((outcome) => outcome.failures),
        context,
      ),
      judgedLevels: this.listLevels(outcomes, true),
      unjudgedLevels: this.listLevels(outcomes, false),
      violations: this.judge(
        outcomes.flatMap((outcome) => outcome.violations),
        context,
      ),
    };
  }
}
