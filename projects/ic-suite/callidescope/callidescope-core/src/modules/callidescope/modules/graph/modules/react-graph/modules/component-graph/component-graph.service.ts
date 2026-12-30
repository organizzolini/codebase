import { Injectable } from "@nestjs/common";

import { GraphDepthService } from "../../../graph-depth/graph-depth.service";
import { StronglyConnectedComponentsService } from "../../../strongly-connected-components/strongly-connected-components.service";

import type {
  CondensedGraph,
  DirectedGraph,
  ReactNode,
  ReactTemplate,
} from "../../../../graph.types";
import type { ComponentGraphContext } from "./component-graph.types";
import type { CallableId } from "@callidescope/interface";

/** Builds the condensed React component graph and cycle depths. */
@Injectable()
export class ComponentGraphService {
  // 🏗 Dependency Injection

  constructor(
    private readonly graphDepthService: GraphDepthService,
    private readonly stronglyConnectedComponentsService: StronglyConnectedComponentsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Adds a component edge and registers both endpoints. */
  private addEdge<NodeId>(args: {
    from: NodeId;
    nodeIds: Set<NodeId>;
    successors: Map<NodeId, Set<NodeId>>;
    to: NodeId;
  }): void {
    args.nodeIds.add(args.from);
    args.nodeIds.add(args.to);
    const successors = args.successors.get(args.from) ?? new Set();
    successors.add(args.to);
    args.successors.set(args.from, successors);
  }

  /** Builds the directed component graph, including opaque component leaves. */
  private buildComponentGraph(
    templates: ReadonlyMap<CallableId, ReactTemplate>,
  ): {
    graph: DirectedGraph<CallableId | symbol>;
    nodeIds: Set<CallableId | symbol>;
  } {
    const nodeIds = new Set<CallableId | symbol>(templates.keys());
    const successors = new Map<CallableId | symbol, Set<CallableId | symbol>>();
    const collect = (
      nodes: readonly ReactNode[],
      ownerId: CallableId | symbol,
    ): void => {
      for (const node of nodes) {
        if (node.kind === "dom-element" || node.kind === "fragment") {
          collect(node.children, ownerId);
          continue;
        }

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

        this.addEdge({
          from: ownerId,
          nodeIds,
          successors,
          to: Symbol("unresolved component"),
        });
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

  /** Finds recursive components so measurements can stop at cycles. */
  private findCyclicComponents(args: {
    condensed: CondensedGraph<CallableId | symbol>;
    graph: DirectedGraph<CallableId | symbol>;
  }): Set<CallableId> {
    const cyclicCallableIds = new Set<CallableId>();

    for (const members of args.condensed.memberIdsByComponent) {
      if (members.length > 1) {
        for (const member of members) {
          if (typeof member !== "symbol") {
            cyclicCallableIds.add(member);
          }
        }
        continue;
      }

      const [member] = members;

      if (
        member !== undefined &&
        typeof member !== "symbol" &&
        (args.graph.successorsByNode.get(member) ?? []).includes(member)
      ) {
        cyclicCallableIds.add(member);
      }
    }

    return cyclicCallableIds;
  }

  // 🌎 Public Methods

  /** Creates the condensed component graph, depth map, and memo table. */
  public buildContext(args: {
    readonly templates: ReadonlyMap<CallableId, ReactTemplate>;
  }): ComponentGraphContext {
    const { graph, nodeIds } = this.buildComponentGraph(args.templates);
    const condensed = this.stronglyConnectedComponentsService.condense({
      graph,
      nodeIds,
    });
    const depths = this.graphDepthService.measure({ condensed, graph });
    const componentDepthByCallable = new Map<CallableId, number>();
    const componentIdByCallable = new Map<CallableId, number>();

    for (const callableId of args.templates.keys()) {
      const componentId = condensed.componentIdByNode.get(callableId);

      if (componentId === undefined) {
        continue;
      }

      componentIdByCallable.set(callableId, componentId);
      const depth = depths.byComponent.at(componentId)?.depth;

      if (depth !== undefined) {
        componentDepthByCallable.set(callableId, depth);
      }
    }

    return {
      componentDepthByCallable,
      componentIdByCallable,
      cyclicCallableIds: this.findCyclicComponents({ condensed, graph }),
      memo: new Map(),
      templates: args.templates,
    };
  }
}
