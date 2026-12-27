import { Injectable } from "@nestjs/common";

import { TypescriptImportGraphService } from "./modules/typescript-import-graph/typescript-import-graph.service";
import { TypescriptCompilerService } from "./modules/typescript-loader/modules/typescript-compiler/typescript-compiler.service";
import { TypescriptLoaderService } from "./modules/typescript-loader/typescript-loader.service";
import { TypescriptProjectService } from "./modules/typescript-project/typescript-project.service";

import type { ProjectFolder } from "../project-files/project-files.types";
import type {
  ImportFile,
  ProjectOptions,
  TypescriptProject,
  TypescriptProjectProgram,
} from "./typescript.types";
import type { TypescriptImportGraph } from "@codependix/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * The `typescript` module's public surface: discovers TypeScript projects, builds their
 * `ts.Program`s, and builds and renders their file-level import graphs. A facade over
 * `TypescriptProjectService`, `TypescriptImportGraphService` and `TypescriptLoaderService`.
 */
@Injectable()
/* v8 ignore stop */
export class TypescriptService {
  // 🏗 Dependency Injection

  constructor(
    private readonly typescriptCompilerService: TypescriptCompilerService,
    private readonly typescriptImportGraphService: TypescriptImportGraphService,
    private readonly typescriptLoaderService: TypescriptLoaderService,
    private readonly typescriptProjectService: TypescriptProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Builds a project's internal file-level import Graph from its program. */
  buildGraph(projectProgram: TypescriptProjectProgram): TypescriptImportGraph {
    return this.typescriptImportGraphService.buildGraph(projectProgram);
  }

  /** Builds one project's program, keeping the host and options alongside it. */
  buildProgram(project: TypescriptProject): TypescriptProjectProgram {
    return this.typescriptProjectService.buildProgram(project);
  }

  /**
   * Filters an already-read list of Nx projects down to the ones carrying
   * a tsconfig at `projectTsconfigPath` under their root, and describes each one.
   */
  discoverProjects(
    projects: ProjectFolder[],
    projectTsconfigPath: string,
  ): TypescriptProject[] {
    return this.typescriptProjectService.discoverProjects(
      projects,
      projectTsconfigPath,
    );
  }

  /**
   * Runs what imports a project's files, decorators included, starting no application. It tells of
   * each rejection that nothing in the project handles.
   */
  async loadProject<Result>(
    project: TypescriptProject,
    action: (importFile: ImportFile) => Promise<Result>,
    onRejection: (reason: unknown) => void,
  ): Promise<Result> {
    return this.typescriptLoaderService.loadProject(
      project,
      action,
      onRejection,
    );
  }

  /** The compiler options of a project's configurations, which say where its imports lead. */
  readOptions(project: TypescriptProject): ProjectOptions {
    return this.typescriptCompilerService.readOptions(project);
  }

  /** The workspace's own file an import leads to, under a project's options. */
  resolveImport(
    specifier: string,
    importer: string,
    options: ProjectOptions,
  ): string | undefined {
    return this.typescriptCompilerService.resolve(specifier, importer, options);
  }
}
