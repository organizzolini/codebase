import {
  BoundariesService,
  BoundaryCheckService,
  BoundaryCyclesService,
  BoundaryFailureService,
  BoundaryGraphService,
  BoundarySelectorService,
  FileImportsWorkspaceGraphService,
  MeasurementService,
  ModuleGraphService,
  NeighborhoodService,
  NestjsModulesWorkspaceGraphService,
  NestjsProjectService,
  PathQueryService,
  RunContextService,
  WorkspaceGraphService,
} from "@codependix/core";
import {
  ConfigurationModule,
  ConfigurationService,
  InertFactoriesService,
  ModuleClassesService,
  ModuleDeclarationsService,
  NestjsSourceService,
  ProjectFilesService,
  PythonImportGraphService,
  PythonImportParserService,
  PythonProjectService,
  PythonService,
  TypescriptCompilerService,
  TypescriptImportGraphService,
  TypescriptLoaderService,
  TypescriptProjectService,
  TypescriptService,
} from "@codependix/input";
import {
  AnchorsService,
  BoundaryOutcomeReportService,
  BoundaryReportService,
  DeliveryService,
  MermaidService,
  PathReportService,
} from "@codependix/output";
import { NestFactory } from "@nestjs/core";

import { LoggerService } from "@codebase/observability";

import type {
  INestApplicationContext,
  NestApplicationOptions,
} from "@nestjs/common";

// 🔐 Private Constants

const QUIET_CONTEXT_OPTIONS: Readonly<NestApplicationOptions> = {
  logger: false,
};

/** Builders wired by hand as `@codependix/cli` does; see `getConfigurationService`. */
const logger = new LoggerService();

/** Shared booted `ConfigurationModule`, or `undefined` until first asked. */
let configurationContextPromise: Promise<INestApplicationContext> | undefined;

// 🔑 Public Constants

/** Reads the Nx project graph and renders a one-hop Neighborhood. */
export const neighborhoodService = new NeighborhoodService();

/** Renders the whole-workspace Nx graph. */
export const workspaceGraphService = new WorkspaceGraphService(
  neighborhoodService,
);

/** Lists a project's files and joins their imports into a graph. */
const projectFilesService = new ProjectFilesService();

/** Reduces an explored container to a module graph and renders it. */
export const moduleGraphService = new ModuleGraphService();

/** Discovers TypeScript projects and builds each one's `ts.Program`. */
export const typescriptProjectService = new TypescriptProjectService();

/** Compiles the files of a project that is being loaded. */
const typescriptCompilerService = new TypescriptCompilerService(
  typescriptProjectService,
);

/** Builds and renders a project's TypeScript file-level import graph. */
export const typescriptService = new TypescriptService(
  typescriptCompilerService,
  new TypescriptImportGraphService(
    projectFilesService,
    typescriptProjectService,
  ),
  new TypescriptLoaderService(
    new InertFactoriesService(),
    typescriptCompilerService,
  ),
  typescriptProjectService,
);

/** Finds the module files of a NestJS project. */
const nestjsSourceService = new NestjsSourceService(
  new ModuleDeclarationsService(typescriptService),
  projectFilesService,
  typescriptService,
);

/** Explores a NestJS project's container in preview mode. */
export const nestjsProjectService = new NestjsProjectService(
  logger,
  new ModuleClassesService(nestjsSourceService),
  nestjsSourceService,
  typescriptService,
);

/** Discovers Python projects and lists each one's source files. */
export const pythonProjectService = new PythonProjectService(
  projectFilesService,
);

/** Builds and renders a project's Python file-level import graph. */
export const pythonService = new PythonService(
  new PythonImportGraphService(
    projectFilesService,
    new PythonImportParserService(),
    pythonProjectService,
  ),
  pythonProjectService,
);

/**
 * Closes the container `getConfigurationService` booted. Called once the run is over; an open context holds the process open.
 */
export async function closeConfigurationService(): Promise<void> {
  if (configurationContextPromise !== undefined) {
    const context = await configurationContextPromise;
    await context.close();
    configurationContextPromise = undefined;
  }
}

/**
 * Resolves a configuration file's export destinations, plus command-line overrides. Booted from
 * `ConfigurationModule`, which exposes the package's one public service.
 */
export async function getConfigurationService(): Promise<ConfigurationService> {
  configurationContextPromise ??= NestFactory.createApplicationContext(
    ConfigurationModule,
    QUIET_CONTEXT_OPTIONS,
  );

  const context = await configurationContextPromise;

  return context.get(ConfigurationService);
}

/**
 * Resolves the run context a `--projects` run builds: its selection and dependency closure.
 */
export async function getRunContextService(): Promise<RunContextService> {
  return new RunContextService(
    await getConfigurationService(),
    neighborhoodService,
  );
}

/** Reads and rewrites codependix's own named anchor blocks. */
export const anchorsService = new AnchorsService();

/** Turns a resolved export configuration into file I/O. */
export const deliveryService = new DeliveryService(anchorsService);

/** Judges a built graph against declared boundary rules. */
export const boundariesService = new BoundariesService(
  new BoundaryCyclesService(),
  new BoundarySelectorService(),
);

/** Renders boundary violations into the lines a run prints. */
export const boundaryReportService = new BoundaryReportService();

/** Reports what a boundary pass found, charged to projects and judged. */
export const boundaryOutcomeReportService = new BoundaryOutcomeReportService(
  boundaryReportService,
);

/** Combines project-level file imports into a workspace graph. */
export const fileImportsWorkspaceGraphService =
  new FileImportsWorkspaceGraphService();

/** Combines NestJS module graphs into a workspace graph. */
export const nestjsModulesWorkspaceGraphService =
  new NestjsModulesWorkspaceGraphService();

/** Measures each graph once, for every pass. */
export const measurementService = new MeasurementService(
  await getConfigurationService(),
  fileImportsWorkspaceGraphService,
  logger,
  moduleGraphService,
  neighborhoodService,
  nestjsModulesWorkspaceGraphService,
  nestjsProjectService,
  pythonService,
  typescriptService,
  workspaceGraphService,
);

/** Judges every level against its rules, charging findings to projects. */
export const boundaryCheckService = new BoundaryCheckService(
  boundariesService,
  new BoundaryFailureService(neighborhoodService),
  new BoundaryGraphService(),
  logger,
  measurementService,
);

/** Renders every built graph as a mermaid diagram. */
export const mermaidService = new MermaidService();

/** Renders path query results as JSON, Markdown, or Mermaid. */
export const pathReportService = new PathReportService();

/** Finds shortest paths across codependix graph levels. */
export const pathQueryService = new PathQueryService(measurementService);
