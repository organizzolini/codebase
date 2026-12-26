import { Injectable } from "@nestjs/common";

import { ModuleGraphService } from "../../../module-graph/module-graph.service";
import { NestjsProjectService } from "../../../nestjs-project/nestjs-project.service";
import { PythonService } from "../../../python/python.service";
import { TypescriptService } from "../../../typescript/typescript.service";

import type { NestjsProject } from "../../../nestjs-project/nestjs-project.types";
import type { PythonProject } from "../../../python/python.types";
import type { TypescriptProject } from "../../../typescript/typescript.types";
import type { BuiltGraphs, BuiltModuleGraph } from "./graph-reader.types";
import type {
  PythonImportGraph,
  TypescriptImportGraph,
} from "@codependix/interface";

/**
 * Reads one project's graph, building it the first time a run asks: exports,
 * boundaries and comparisons all read through here.
 */
@Injectable()
export class GraphReaderService {
  // 🏗 Dependency Injection

  constructor(
    private readonly moduleGraphService: ModuleGraphService,
    private readonly nestjsProjectService: NestjsProjectService,
    private readonly pythonService: PythonService,
    private readonly typescriptService: TypescriptService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** A NestJS project's module graph. A container that fails is tried again by the next reader. */
  public async readModuleGraph(
    graphs: BuiltGraphs,
    project: NestjsProject,
  ): Promise<BuiltModuleGraph> {
    const built = graphs.nestjs.get(project.name);

    if (built !== undefined) return built;

    const tree = await this.nestjsProjectService.exploreProject(project);
    const read = {
      graph: this.moduleGraphService.buildGraph(tree, project.name),
      tree,
    };
    graphs.nestjs.set(project.name, read);

    return read;
  }

  /** A Python project's file import graph. */
  public readPythonGraph(
    graphs: BuiltGraphs,
    project: PythonProject,
  ): PythonImportGraph {
    const read =
      graphs.python.get(project.name) ?? this.pythonService.buildGraph(project);
    graphs.python.set(project.name, read);

    return read;
  }

  /** A TypeScript project's file import graph. */
  public readTypescriptGraph(
    graphs: BuiltGraphs,
    project: TypescriptProject,
  ): TypescriptImportGraph {
    const read =
      graphs.typescript.get(project.name) ??
      this.typescriptService.buildGraph(
        this.typescriptService.buildProgram(project),
      );
    graphs.typescript.set(project.name, read);

    return read;
  }
}
