import { Injectable } from "@nestjs/common";

import { StronglyConnectedComponentsService } from "../../../strongly-connected-components/strongly-connected-components.service";

import type {
  DirectedGraph,
  ReactNode,
  ReactTemplate,
} from "../../../../graph.types";
import type { DomGraphContext } from "./dom-graph.types";
import type { CallableId } from "@callidescope/interface";

/** Condenses component cycles so DOM tree walks terminate deterministically. */
@Injectable()
export class DomGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly stronglyConnectedComponentsService: StronglyConnectedComponentsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds a directed component edge and registers both endpoints. */
  private addEdge(args: {
    from: CallableId;
    nodeIds: Set<CallableId>;
    successors: Map<CallableId, Set<CallableId>>;
    to: CallableId;
  }): void {
    args.nodeIds.add(args.from);
    args.nodeIds.add(args.to);
    const successors = args.successors.get(args.from) ?? new Set();
    successors.add(args.to);
    args.successors.set(args.from, successors);
  }

  /** Builds the component-to-component graph traversed during DOM expansion. */
  private buildGraph(templates: ReadonlyMap<CallableId, ReactTemplate>): {
    graph: DirectedGraph<CallableId>;
    nodeIds: Set<CallableId>;
  } {
    const nodeIds = new Set<CallableId>(templates.keys());
    const successors = new Map<CallableId, Set<CallableId>>();
    const collect = (
      nodes: readonly ReactNode[],
      ownerId: CallableId,
    ): void => {
      for (const node of nodes) {
        if (node.kind === "component" && node.targetId !== undefined) {
          this.addEdge({
            from: ownerId,
            nodeIds,
            successors,
            to: node.targetId,
          });
          collect(node.children, node.targetId);
          continue;
        }

        collect(node.children, ownerId);
      }
    };

    for (const [componentId, template] of templates) {
      collect(template.roots, componentId);
    }

    return {
      graph: {
        successorsByNode: new Map(
          [...nodeIds].map((nodeId) => [
            nodeId,
            [...(successors.get(nodeId) ?? new Set())],
          ]),
        ),
      },
      nodeIds,
    };
  }

  // 🌎 Public Methods

  /** Builds condensed cycle indices and memoization state for DOM measurement. */
  public buildContext(args: {
    readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
  }): DomGraphContext {
    const { graph, nodeIds } = this.buildGraph(args.templates);
    const condensed = this.stronglyConnectedComponentsService.condense({
      graph,
      nodeIds,
    });
    const componentIdByCallable = new Map<CallableId, number>();

    for (const callableId of args.templates.keys()) {
      const componentId = condensed.componentIdByNode.get(callableId);

      if (componentId !== undefined) {
        componentIdByCallable.set(callableId, componentId);
      }
    }

    return {
      componentIdByCallable,
      memo: new Map(),
      templates: args.templates,
    };
  }
}
