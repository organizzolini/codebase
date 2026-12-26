import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { ModuleGraphService } from "../../../../../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../../../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../../../../../nestjs-project/nestjs-project.service";
import { GraphReaderService } from "../../../../../graph-reader/graph-reader.service";
import { describeError } from "../../measurement.constants";

import type { NxProject } from "../../../../../../../neighborhood/neighborhood.types";
import type { NestjsProject } from "../../../../../../../nestjs-project/nestjs-project.types";
import type {
  MeasuredEdges,
  MeasurementContext,
} from "../../measurement.types";
import type { MeasuredNode } from "@codependix/interface";
import type { Type } from "@nestjs/common";

/**
 * Measures the NestJS module imports of the covered projects, naming each
 * module by its class, its declaring file and that file's project.
 */
@Injectable()
export class ModuleImportsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly graphReaderService: GraphReaderService,
    private readonly logger: LoggerService,
    private readonly moduleGraphService: ModuleGraphService,
    private readonly neighborhoodService: NeighborhoodService,
    private readonly nestjsProjectService: NestjsProjectService,
  ) {
    this.logger.setContext(ModuleImportsService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A module as a node, placed at the file under its project declaring it. */
  private describeModule(
    context: MeasurementContext,
    project: NestjsProject,
    module: { readonly file: string; readonly name: string },
  ): MeasuredNode {
    const file = path
      .relative(
        context.workingDirectory,
        path.join(project.absoluteRoot, module.file),
      )
      .replaceAll("\\", "/");

    return { file, name: module.name, project: project.name };
  }

  /** The NestJS projects of a list, each rooted where its side says. */
  private describeProjects(
    context: MeasurementContext,
    projects: readonly NxProject[],
  ): NestjsProject[] {
    return this.nestjsProjectService.discoverProjects(
      [...projects],
      context.configuration.nestjsRootModules,
    );
  }

  /** Every module class a project or its dependencies declare, as a node. */
  private async listModules(
    context: MeasurementContext,
    project: NestjsProject,
  ): Promise<Map<Type<unknown>, MeasuredNode>> {
    const closure = new Set(
      this.neighborhoodService.resolveDependencyClosure(context.graph, [
        project.name,
      ]),
    );
    const declaring = context.projects.filter(
      ({ name }) => closure.has(name) || name === project.name,
    );
    const modules = new Map<Type<unknown>, MeasuredNode>();

    for (const owner of this.describeProjects(context, declaring)) {
      const classes = await this.nestjsProjectService.listModuleClasses(owner);

      for (const [moduleClass, file] of classes) {
        modules.set(
          moduleClass,
          this.describeModule(context, owner, {
            file,
            name: moduleClass.name,
          }),
        );
      }
    }

    return modules;
  }

  /** One container's edges, each end placed where its class is declared. */
  private async measureProject(
    context: MeasurementContext,
    project: NestjsProject,
  ): Promise<MeasuredEdges> {
    const { tree } = await this.graphReaderService.readModuleGraph(
      context.builtGraphs,
      project,
    );
    const modules = await this.listModules(context, project);
    const ambient = this.moduleGraphService.findAmbientModules(tree);
    const place = (
      name: string,
      moduleClass: Type<unknown> | undefined,
    ): MeasuredNode => (moduleClass && modules.get(moduleClass)) ?? { name };
    const edges = tree.flatMap((module) =>
      module.imports.flatMap((imported, index) =>
        ambient.has(
          this.moduleGraphService.identifyImport(module, index, imported),
        )
          ? []
          : [
              {
                source: place(module.name, module.moduleClass),
                target: place(imported, module.importedClasses?.[index]),
              },
            ],
      ),
    );
    this.reportOmitted(project, edges);

    return edges;
  }

  /** Says which imports have no project at either end, so none lists them. */
  private reportOmitted(project: NestjsProject, edges: MeasuredEdges): void {
    const imports = edges
      .filter(
        ({ source, target }) =>
          source.project === undefined && target.project === undefined,
      )
      .map(({ source, target }) => `${source.name} → ${target.name}`);

    if (imports.length === 0) return;

    this.logger.warn(
      "⚠️ Omitted NestJS imports not listed anywhere: no module file of the project or its dependencies exports either end",
      undefined,
      { imports, project: project.name },
    );
  }

  // 🌎 Public Methods

  /** Every module import touching a covered project, listed once per container holding it. */
  public async measure(context: MeasurementContext): Promise<MeasuredEdges> {
    const edges: MeasuredEdges[number][] = [];
    const covered = new Set(context.covered.map(({ name }) => name));

    // One container at a time: modules sharing a file must not race to load it.
    for (const project of this.describeProjects(context, context.covered)) {
      try {
        edges.push(...(await this.measureProject(context, project)));
      } catch (error) {
        throw new Error(
          `❌ the NestJS module graph of ${project.name} could not be built: ${describeError(error)}`,
          { cause: error },
        );
      }
    }

    return edges.filter(
      ({ source, target }) =>
        covered.has(source.project ?? "") || covered.has(target.project ?? ""),
    );
  }
}
