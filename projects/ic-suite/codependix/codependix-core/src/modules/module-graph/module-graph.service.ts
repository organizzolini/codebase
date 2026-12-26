import path from "node:path";

import { Injectable } from "@nestjs/common";

import { MODULE_GRAPH_AMBIENT_MINIMUM_MODULES } from "./module-graph.constants";

import type { NestjsExploredModule } from "../nestjs-project/nestjs-project.types";
import type { ModuleIdentity } from "./module-graph.types";
import type {
  NestjsModuleGraph,
  NestjsModuleGraphEdge,
  NestjsModuleGraphNode,
} from "@codependix/interface";

/**
 * Reduces an explored NestJS container into a graph and renders it.
 *
 * `NestjsProjectService.exploreProject` lists every `@Global()` module as an import of
 * every other module. Drawn literally, that buries the structure, so those edges are
 * left out and the global module is drawn as a rounded node on its own.
 */
@Injectable()
export class ModuleGraphService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Walks the tree into the edges worth drawing and the nodes they touch. */
  private collectEdgesAndNodes(
    tree: NestjsExploredModule[],
    ambient: ReadonlyMap<ModuleIdentity, string>,
  ): {
    connectedModuleNames: Set<string>;
    edges: NestjsModuleGraphEdge[];
    nodes: NestjsModuleGraphNode[];
  } {
    const nodes: NestjsModuleGraphNode[] = [];
    const connectedModuleNames = new Set<string>();
    const edges: NestjsModuleGraphEdge[] = [];

    const addNode = (name: string, declaringFile: string): void => {
      if (
        !nodes.some(
          (node) => node.name === name && node.declaringFile === declaringFile,
        )
      ) {
        nodes.push({ declaringFile, name });
      }
    };

    for (const node of tree) {
      addNode(node.name, node.declaringFile ?? "");
    }

    for (const node of tree) {
      for (const [index, importedName] of node.imports.entries()) {
        if (ambient.has(this.identifyImport(node, index, importedName)))
          continue;

        edges.push({ source: node.name, target: importedName });
        connectedModuleNames.add(node.name);
        connectedModuleNames.add(importedName);

        const matchingTreeNode = tree.find(
          (candidate) => candidate.name === importedName,
        );
        addNode(importedName, matchingTreeNode?.declaringFile ?? "");
      }
    }

    return { connectedModuleNames, edges, nodes };
  }

  /** Sorts edges by source then target so the rendered diagram never churns. */
  private compareEdges(
    first: NestjsModuleGraphEdge,
    second: NestjsModuleGraphEdge,
  ): number {
    return (
      first.source.localeCompare(second.source) ||
      first.target.localeCompare(second.target)
    );
  }

  /** Sorts nodes by name then declaring file so the graph is stable. */
  private compareNodes(
    first: NestjsModuleGraphNode,
    second: NestjsModuleGraphNode,
  ): number {
    return (
      first.name.localeCompare(second.name) ||
      first.declaringFile.localeCompare(second.declaringFile)
    );
  }

  /** Sorts names into a stable order. */
  private sortNames(names: Set<string> | string[]): string[] {
    return [...names].toSorted((first, second) => first.localeCompare(second));
  }

  // 🌎 Public Methods

  /** Reduces an explored container to a Graph of its module imports. */
  buildGraph(
    tree: NestjsExploredModule[],
    projectName: string,
  ): NestjsModuleGraph {
    const ambient = this.findAmbientModules(tree);
    const { connectedModuleNames, edges, nodes } = this.collectEdgesAndNodes(
      tree,
      ambient,
    );
    const sortedNodes = nodes.toSorted((first, second) =>
      this.compareNodes(first, second),
    );
    const distinctModuleNames = this.sortNames(
      new Set(sortedNodes.map((node) => node.name)),
    );

    return {
      ambientModuleNames: this.sortNames(new Set(ambient.values())),
      edges: edges.toSorted((first, second) =>
        this.compareEdges(first, second),
      ),
      isolatedModuleNames: distinctModuleNames.filter(
        (moduleName) => !connectedModuleNames.has(moduleName),
      ),
      nodes: sortedNodes,
      projectName,
    };
  }

  /** Derives the project-relative folder a module belongs to from its declaring file. */
  deriveModuleFolder(node: NestjsModuleGraphNode): string {
    return path.posix.dirname(node.declaringFile.replaceAll("\\", "/"));
  }

  /**
   * The modules all the others import, since a global module is registered into every module. Keyed by class, so namesakes are counted apart.
   */
  findAmbientModules(
    tree: readonly NestjsExploredModule[],
  ): Map<ModuleIdentity, string> {
    const ambient = new Map<ModuleIdentity, string>();

    if (tree.length < MODULE_GRAPH_AMBIENT_MINIMUM_MODULES) return ambient;

    const counts = new Map<ModuleIdentity, number>();

    for (const module of tree) {
      for (const [index, name] of module.imports.entries()) {
        const identity = this.identifyImport(module, index, name);
        const count = (counts.get(identity) ?? 0) + 1;
        counts.set(identity, count);

        if (count >= tree.length - 1) ambient.set(identity, name);
      }
    }

    return ambient;
  }

  /** What tells one of a module's imports from another of the same name. */
  identifyImport(
    { importedClasses }: NestjsExploredModule,
    index: number,
    name: string,
  ): ModuleIdentity {
    return importedClasses?.[index] ?? name;
  }
}
