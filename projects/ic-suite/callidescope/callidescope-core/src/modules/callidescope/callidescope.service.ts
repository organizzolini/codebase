import { ConfigurationService } from "@callidescope/input";
import { ProjectReportsService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { CallablesService } from "../callables/callables.service";
import { ExternalService } from "../classes/modules/external/external.service";
import { GraphService } from "../graph/graph.service";
import { ProgramService } from "../program/program.service";
import { FileFilterService } from "../workspace/file-filter.service";
import { WorkspaceService } from "../workspace/workspace.service";

import { INCLUDE_CONSTRUCTOR_EDGES } from "./callidescope.constants";
import { CallStacksService } from "./modules/call-stacks/call-stacks.service";
import { EntriesService } from "./modules/entries/entries.service";
import { ReportBuilderService } from "./modules/report-builder/report-builder.service";

import type { CallableCollection } from "../callables/callables.types";
import type { DepthMeasurement, ReactRootGroup } from "../graph/graph.types";
import type { AssembledCallableGraph } from "../graph/modules/callable-graph/callable-graph.types";
import type { ProgramSet } from "../program/program.types";
import type {
  FileFilter,
  WorkspaceProject,
} from "../workspace/workspace.types";
import type {
  AnalyzeOutcome,
  CallidescopeMeasurement,
  DiscoveredWorkspace,
  LocateOutcome,
  MeasureArguments,
  ProjectDeclarations,
} from "./callidescope.types";
import type { EntryPointCollection } from "./modules/entries/entries.types";
import type {
  CallidescopeLimitOverrides,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
} from "@callidescope/input";
import type {
  CallableId,
  CallGraphResult,
  CallGraphSummary,
  CallidescopeLimits,
  ProjectReport,
  ReactResult,
} from "@callidescope/interface";

/**
 * Runs one trace of a workspace, from each project's tsconfig to findings.
 */
@Injectable()
export class CallidescopeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callStacksService: CallStacksService,
    private readonly callablesService: CallablesService,
    private readonly entryPointsService: EntriesService,
    private readonly externalService: ExternalService,
    private readonly fileFilterService: FileFilterService,
    private readonly graphService: GraphService,
    private readonly programService: ProgramService,
    private readonly configurationService: ConfigurationService,
    private readonly projectReportsService: ProjectReportsService,
    private readonly reportBuilderService: ReportBuilderService,
    private readonly workspaceService: WorkspaceService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Derives every finding from the collected callables and their graph. */
  private analyze({
    assembled,
    collection,
    entryPoints,
    projectLimits,
    projectNames,
    reactResults,
  }: {
    assembled: AssembledCallableGraph;
    collection: CallableCollection;
    entryPoints: EntryPointCollection;
    /** The depth and breadth limits each traced project is judged against. */
    projectLimits: ProjectLimitsLookup;
    projectNames: readonly string[];
    reactResults: ReactResult[];
  }): AnalyzeOutcome {
    const { breadthMeasurement, condensed, graph, measurement } = assembled;
    const projects = this.reportBuilderService.build({
      breadthMeasurement,
      callablesById: collection.byId,
      condensed,
      entryPoints,
      fileCountByProject: collection.fileCountByProject,
      graph,
      measurement,
      projectNames,
      reactResults,
    });

    const summary: CallGraphSummary = {
      callableCount: collection.byId.size,
      cyclicComponentCount: condensed.memberIdsByComponent.filter(
        (members) => members.length > 1,
      ).length,
      edgeCount: graph.edges.length,
      entryPointCount: entryPoints.entryPoints.length,
      fileCount: collection.fileCount,
      maximumDepth: this.readMaximumDepth(measurement),
      projectCount: projectNames.length,
      unresolvedCallCount: graph.unresolvedCalls.length,
    };

    const findings = this.findFindings({
      limits: projectLimits,
      reports: projects,
    });

    return {
      projectLimits,
      result: {
        deepStacks: findings.deepStacks,
        projects,
        reactResults,
        summary,
        wideCallables: findings.wideCallables,
      },
      unresolvedAddresses: entryPoints.unresolvedAddresses,
    };
  }

  /** Measures only roots explicitly resolved from the configured address lists. */
  private buildReactRootGroups(args: {
    addressCallableIds: readonly CallableId[];
    collection: CallableCollection;
    projectLimits: ProjectLimitsLookup;
  }): ReactRootGroup[] {
    const rootsByProject = new Map<string, CallableId[]>();

    for (const rootId of args.addressCallableIds) {
      const projectName = args.collection.byId.get(rootId)?.node.projectName;

      if (projectName === undefined) {
        continue;
      }

      const roots = rootsByProject.get(projectName) ?? [];
      roots.push(rootId);
      rootsByProject.set(projectName, roots);
    }

    const rootGroups: ReactRootGroup[] = [...rootsByProject].flatMap(
      ([projectName, roots]) => {
        const limits =
          args.projectLimits.byProject.get(projectName) ??
          args.projectLimits.workspace;
        const reactLimits = {
          maximumComponentBreadth: limits.maximumComponentBreadth,
          maximumComponentDepth: limits.maximumComponentDepth,
          maximumDomBreadth: limits.maximumDomBreadth,
          maximumDomDepth: limits.maximumDomDepth,
        };

        const hasLimits = Object.values(reactLimits).some(
          (limit: number | undefined) => limit !== undefined,
        );

        return hasLimits ? [{ limits: reactLimits, projectName, roots }] : [];
      },
    );

    return rootGroups;
  }

  /** Teaches the external service what the programs own. */
  private configureExternal(args: {
    programSet: ProgramSet;
    workspaceRoot: string;
  }): void {
    this.externalService.configure({
      ownedFilePaths: new Set(args.programSet.ownerByFilePath.keys()),
      workspaceRoot: args.workspaceRoot,
    });
  }

  /**
   * Collects every callable, before analysis. Both `measure` and `locate` read the same
   * declarations, so an address resolves against the files a gated run measures.
   */
  private async discoverCallables(
    args: MeasureArguments,
  ): Promise<DiscoveredWorkspace> {
    const {
      fileFilter,
      programSet,
      projects,
      startingProjects,
      unreachedProjectNames,
    } = this.discoverPrograms(args);
    const projectNames = projects.map((project) => project.name);
    // Between discovery and collection, which is the only moment either
    // answer can be had: a project's own file sits at a root discovery is
    // what finds, and its `exclude` decides what collection may look at.
    const declarations = await this.loadProjectDeclarations({
      authoredLimits: args.authoredLimits,
      configuration: args.configuration,
      configurationPath: args.configurationPath,
      limitOverrides: args.limitOverrides,
      projectConfigurationRoot: args.projectConfigurationRoot,
      projectNames,
      workspaceRoot: args.workspaceRoot,
    });

    this.configureExternal({ programSet, workspaceRoot: args.workspaceRoot });

    const collection = this.callablesService.collect({
      fileFilter: this.fileFilterService.buildProjectFileFilter({
        excludeByProject: declarations.excludeByProject,
        fileFilter,
        projects,
      }),
      includeTests: args.configuration.entryPoints.includeTests,
      // The fifth `entryPoints` field, read here rather than beside the other
      // four: the rest decide which of the collected callables root a stack,
      // and this one decides whether a file is collected at all — so it is
      // spent at collection, the same layer a project's `exclude` is.
      includeTestsByProject: new Map(
        [...declarations.entryPointsByProject].map(([project, entryPoints]) => [
          project,
          entryPoints.includeTests,
        ]),
      ),
      ownerByFilePath: programSet.ownerByFilePath,
      workspaceRoot: args.workspaceRoot,
    });

    return {
      ...declarations,
      collection,
      projectNames,
      // The starting projects rather than the closure: measurement reaches
      // into a project's dependencies, publishing does not. A run scoped to
      // one package would otherwise rewrite a section in every README its
      // imports happened to reach, which is a whole-workspace run's job.
      startingProjectRoots: new Map(
        startingProjects.map((project) => [project.name, project.root]),
      ),
      unreachedProjectNames,
    };
  }

  /**
   * Builds a program for each project a run covers. Excluded projects are dropped
   * before their tsconfig opens.
   */
  private discoverPrograms(args: MeasureArguments): {
    fileFilter: FileFilter;
    programSet: ProgramSet;
    projects: WorkspaceProject[];
    startingProjects: WorkspaceProject[];
    unreachedProjectNames: string[];
  } {
    const fileFilter = this.fileFilterService.buildFileFilter({
      exclude: args.configuration.exclude,
      excludeFrom: args.configuration.excludeFrom,
      workspaceRoot: args.workspaceRoot,
    });
    const projectTsconfigPath =
      this.configurationService.requireProjectTsconfigPath(
        args.configuration.projectTsconfigPath,
        `The projectTsconfigPath setting of ${args.configurationPath}`,
      );
    const startingProjects = this.workspaceService.discoverProjects({
      directories: args.directories,
      fileFilter,
      projectTsconfigPath,
      workspaceRoot: args.workspaceRoot,
    });
    // A run naming no directory already asked for every project, so the walk
    // that would find them again is the one it just did.
    const workspaceProjects =
      args.directories.length === 0
        ? startingProjects
        : this.workspaceService.discoverProjects({
            directories: [],
            fileFilter,
            projectTsconfigPath,
            workspaceRoot: args.workspaceRoot,
          });
    const programSet = this.programService.buildPrograms({
      startingProjects,
      workspaceProjects,
      workspaceRoot: args.workspaceRoot,
    });

    const reached = new Set(
      programSet.programs.map(({ project }) => project.name),
    );

    return {
      fileFilter,
      programSet,
      // The closure rather than the starting roots: a scoped run traces the
      // projects its imports reach as well, so a call into a dependency lands
      // on a frame instead of stopping at the package boundary.
      projects: programSet.programs.map(
        (projectProgram) => projectProgram.project,
      ),
      startingProjects,
      unreachedProjectNames: workspaceProjects
        .map(({ name }) => name)
        .filter((name) => !reached.has(name)),
    };
  }

  /** Finds the stacks over a depth limit and the callables over a breadth limit. */
  private findFindings(args: {
    limits: ProjectLimitsLookup;
    reports: readonly ProjectReport[];
  }): Pick<CallGraphResult, "deepStacks" | "wideCallables"> {
    return {
      deepStacks: this.projectReportsService.findDeepStacks(args),
      wideCallables: this.projectReportsService.findWideCallables(args),
    };
  }

  /**
   * Reads each traced project's entry-point rules, exclusions, limits, and destinations
   * in one load, so a run never mixes two reads.
   */
  private async loadProjectDeclarations(args: {
    authoredLimits: CallidescopeLimits | undefined;
    configuration: ResolvedCallidescopeConfiguration;
    configurationPath: string;
    limitOverrides: CallidescopeLimitOverrides | undefined;
    projectConfigurationRoot: string | undefined;
    projectNames: readonly string[];
    workspaceRoot: string;
  }): Promise<ProjectDeclarations> {
    const loaded = await this.configurationService.loadProjectConfigurations({
      projectConfigurationPath: args.configuration.projectConfigurationPath,
      projectConfigurationRoot: args.projectConfigurationRoot,
      projects: args.projectNames,
      workspaceConfigurationPath: args.configurationPath,
      workspaceRoot: args.workspaceRoot,
    });

    return {
      entryPointsByProject: new Map(
        loaded.map((projectConfiguration) => [
          projectConfiguration.project,
          projectConfiguration.configuration.entryPoints,
        ]),
      ),
      excludeByProject: new Map(
        loaded
          .filter(
            (projectConfiguration) =>
              projectConfiguration.configuration.exclude.length > 0,
          )
          .map((projectConfiguration) => [
            projectConfiguration.project,
            projectConfiguration.configuration.exclude,
          ]),
      ),
      projectLimits: this.configurationService.resolveLimits({
        limitOverrides: args.limitOverrides,
        projectConfigurations: loaded,
        projects: args.projectNames,
        workspaceAuthoredLimits: args.authoredLimits,
        workspaceConfiguration: args.configuration,
        workspaceConfigurationPath: args.configurationPath,
      }),
      // Every loaded project, unfiltered: a complete configuration always
      // names both destinations, so a project publishing nothing wrote
      // `markdown: undefined` rather than being absent here. There is no
      // fan-out left for an absence to fall through to.
      writeByProject: new Map(
        loaded.map((projectConfiguration) => [
          projectConfiguration.project,
          projectConfiguration.configuration.write,
        ]),
      ),
    };
  }

  /**
   * The deepest depth any component reached, closure included. Not what a scoped run is judged on.
   */
  private readMaximumDepth(measurement: DepthMeasurement): number {
    return measurement.byComponent.reduce(
      (deepest, entry) => Math.max(deepest, entry.depth),
      0,
    );
  }

  // 🌎 Public Methods

  /**
   * Collects and assembles the graph without the full analysis, for `depth` and `breadth`.
   */
  public async locate(args: MeasureArguments): Promise<LocateOutcome> {
    const { collection, startingProjectRoots } =
      await this.discoverCallables(args);
    const { graph } = this.graphService.assembleCallables({
      callablesById: collection.byId,
      excludeCallees: args.configuration.excludeCallees,
      includeConstructorEdges: INCLUDE_CONSTRUCTOR_EDGES,
      workspaceRoot: args.workspaceRoot,
    });

    return { callablesById: collection.byId, graph, startingProjectRoots };
  }

  /** Measures a workspace and returns everything the run found. */
  public async measure(
    args: MeasureArguments,
  ): Promise<CallidescopeMeasurement> {
    const {
      collection,
      entryPointsByProject,
      projectLimits,
      projectNames,
      startingProjectRoots,
      unreachedProjectNames,
      writeByProject,
    } = await this.discoverCallables(args);
    const assembled = this.graphService.assembleCallables({
      callablesById: collection.byId,
      excludeCallees: args.configuration.excludeCallees,
      includeConstructorEdges: INCLUDE_CONSTRUCTOR_EDGES,
      workspaceRoot: args.workspaceRoot,
    });
    const entryPoints = this.entryPointsService.resolve({
      callablesById: collection.byId,
      entryPoints: args.configuration.entryPoints,
      entryPointsByProject,
      graph: assembled.graph,
      workspaceRoot: args.workspaceRoot,
    });
    const reactResults = this.graphService.measureReactCollection({
      collection,
      rootGroups: this.buildReactRootGroups({
        addressCallableIds: entryPoints.addressCallableIds,
        collection,
        projectLimits,
      }),
    });
    const analyzed = this.analyze({
      assembled,
      collection,
      entryPoints,
      projectLimits,
      projectNames,
      reactResults,
    });

    return {
      ...analyzed,
      callStacks: this.callStacksService.read({
        ...assembled,
        callablesById: collection.byId,
        entryPoints: entryPoints.entryPoints,
        projectNames: [...startingProjectRoots.keys()],
        unreachedProjectNames,
      }),
      projectNames,
      startingProjectRoots,
      writeByProject,
    };
  }
}
