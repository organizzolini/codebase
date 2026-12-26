import path from "node:path";

import { Injectable } from "@nestjs/common";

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
    private readonly neighborhoodService: NeighborhoodService,
    private readonly nestjsProjectService: NestjsProjectService,
  ) {}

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
    const { graph, tree } = await this.graphReaderService.readModuleGraph(
      context.builtGraphs,
      project,
    );
    const modules = await this.listModules(context, project);
    const drawn = new Set(
      graph.edges.map(({ source, target }) => `${source} ${target}`),
    );
    const place = (
      name: string,
      moduleClass: Type<unknown> | undefined,
    ): MeasuredNode => (moduleClass && modules.get(moduleClass)) ?? { name };

    return tree.flatMap(({ importedClasses, imports, moduleClass, name }) =>
      imports.flatMap((imported, index) =>
        drawn.has(`${name} ${imported}`)
          ? [
              {
                source: place(name, moduleClass),
                target: place(imported, importedClasses?.[index]),
              },
            ]
          : [],
      ),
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
