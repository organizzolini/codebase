import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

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
import type {
  BoundaryCheckContext,
  BoundaryLevelOutcome,
  FileImportsLevel,
  LevelCheckArguments,
  ProjectLevelArguments,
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
    private readonly logger: LoggerService,
    private readonly measurementService: MeasurementService,
  ) {
    this.logger.setContext(BoundaryCheckService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a level is one language's file imports. */
  private isFileImports(
    level: CodependixBoundaryLevel,
  ): level is FileImportsLevel {
    return level === "python" || level === "typescript";
  }

  /** Whether a project outside the build set has anything at a level. One that cannot be read has. */
  private async isHeldElsewhere<Project extends { name: string }>({
    buildGraph,
    levelArguments: { context },
    listProjects,
  }: ProjectLevelArguments<Project>): Promise<boolean> {
    const read = new Set(context.buildProjects.map(({ name }) => name));

    for (const project of listProjects(context, context.projects)) {
      if (read.has(project.name)) continue;

      try {
        const { nodes } = await buildGraph(project);
        if (nodes.length > 0) return true;
      } catch {
        return true;
      }
    }

    return false;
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

  /** The names of the projects a level would read, had `exclude` not named them. */
  private listExcluded<Project extends { name: string }>(
    {
      levelArguments: { context },
      listProjects,
    }: ProjectLevelArguments<Project>,
    projects: NxProject[],
  ): string[] {
    const { configuration } = context;
    const excluded = this.measurementService.listExcluded(context, projects);

    return listProjects(
      { ...context, configuration: { ...configuration, exclude: [] } },
      excluded,
    ).map(({ name }) => name);
  }

  /** The levels at which some project was judged, or at which none was. */
  private listLevels(
    outcomes: readonly BoundaryLevelOutcome[],
    isJudged: boolean,
  ): CodependixBoundaryLevel[] {
    return outcomes
      .filter((outcome) => outcome.judgedProjects.length > 0 === isJudged)
      .map(({ level }) => level);
  }

  /** Names the projects that `exclude` kept from the rules, which nothing else would tell. */
  private reportExcluded(outcomes: readonly BoundaryLevelOutcome[]): void {
    const projects = new Set(
      outcomes.flatMap(({ excludedProjects }) => excludedProjects),
    );

    if (projects.size > 0) {
      this.logger.info("🙈 Judged no project that `exclude` names", undefined, {
        projects: [...projects].toSorted(),
      });
    }
  }

  /** Judges every project's file-level import graph in one language. */
  private async runFileImportsLevel(
    args: LevelCheckArguments,
    level: FileImportsLevel,
  ): Promise<BoundaryLevelOutcome> {
    return this.runProjectLevel<Measured<{ name: string }, FileImportGraph>>({
      buildGraph: (project) =>
        this.boundaryGraphService.buildFileImportsGraph(project.read(), level),
      level,
      levelArguments: args,
      listProjects: (context, projects) =>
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

  /** Judges every NestJS project's module graph. */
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
      listProjects: (context: BoundaryCheckContext, projects: NxProject[]) =>
        this.measurementService.listNestjsProjects(context, projects),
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
        excludedProjects: [],
        failures: [],
        judgedProjects: context.selectedProjects.map(({ name }) => name),
        level,
        violations: this.boundariesService.evaluate({ graph, rules }),
      };
    } catch (error) {
      return {
        excludedProjects: [],
        failures: [
          this.boundaryFailureService.collect({
            error,
            graph: context.graph,
            level,
            projects: context.selectedProjects.map((project) => project.name),
            workspaceProjects: context.projects,
          }),
        ],
        judgedProjects: context.selectedProjects.map(({ name }) => name),
        level,
        violations: [],
      };
    }
  }

  /**
   * Judges each build-set project at one level, isolating failures per project so one raise
   * does not stop the rest. A level no project of the whole workspace has a graph at fails.
   */
  private async runProjectLevel<Project extends { name: string }>(
    args: ProjectLevelArguments<Project>,
  ): Promise<BoundaryLevelOutcome> {
    const { level } = args;
    const { context, rules } = args.levelArguments;
    const failures: BoundaryCheckFailure[] = [];
    const violations: BoundaryViolation[] = [];
    const judged = new Set<string>();

    for (const project of args.listProjects(context, context.buildProjects)) {
      try {
        const graph = await args.buildGraph(project);

        if (graph.nodes.length > 0) judged.add(project.name);
        violations.push(...this.boundariesService.evaluate({ graph, rules }));
      } catch (error) {
        judged.add(project.name);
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

    if (judged.size === 0 && !(await this.isHeldElsewhere(args))) {
      failures.push({
        error: describeMissingProject({
          excludedProjects: this.listExcluded(args, context.projects),
          level,
          projectTsconfigPath: context.configuration.projectTsconfigPath,
        }),
        level,
        projects: context.selectedProjects.map((project) => project.name),
      });
    }

    return {
      excludedProjects: this.listExcluded(args, context.selectedProjects),
      failures,
      judgedProjects: context.selectedProjects
        .map(({ name }) => name)
        .filter((name) => judged.has(name)),
      level,
      violations,
    };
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

    this.reportExcluded(outcomes);

    return {
      failures: this.judge(
        outcomes.flatMap((outcome) => outcome.failures),
        context,
      ),
      judgedLevels: this.listLevels(outcomes, true),
      judgedProjects: outcomes.map(({ judgedProjects, level }) => ({
        level,
        projects: judgedProjects,
      })),
      unjudgedLevels: this.listLevels(outcomes, false),
      violations: this.judge(
        outcomes.flatMap((outcome) => outcome.violations),
        context,
      ),
    };
  }
}
