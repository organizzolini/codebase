import { Injectable } from "@nestjs/common";

import { INITIAL_LOW_LINK } from "./strongly-connected-components.constants";

import type { CondensedGraph, DirectedGraph } from "../../graph.types";
import type {
  TarjanState,
  TraversalFrame,
} from "./strongly-connected-components.types";

/**
 * Collapses every cycle in a directed graph into one node.
 *
 * Longest path needs an acyclic graph, so cycles are condensed first. Detecting
 * repeats mid-walk would make memoized depth depend on arrival order.
 */
@Injectable()
export class StronglyConnectedComponentsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Closes a completed node, emitting a component when its low link never moved
   * below its own discovery order.
   */
  private closeNode<NodeId>(args: {
    nodeId: NodeId;
    state: TarjanState<NodeId>;
  }): void {
    const { nodeId, state } = args;

    if (state.lowLink.get(nodeId) !== state.order.get(nodeId)) {
      return;
    }

    // Taken in one slice rather than popped one at a time: the node is always
    // on the stack, so a loop would carry an empty-stack case that cannot
    // happen.
    const members = state.pending.splice(state.pending.indexOf(nodeId));

    for (const member of members) {
      state.onStack.delete(member);
      state.componentIdByNode.set(member, state.memberIdsByComponent.length);
    }

    state.memberIdsByComponent.push(members);
  }

  /** Pops a finished frame, emitting its component and lifting its low link. */
  private finishFrame<NodeId>(args: {
    nodeId: NodeId;
    state: TarjanState<NodeId>;
  }): void {
    const { nodeId, state } = args;

    state.frames.pop();
    this.closeNode({ nodeId, state });

    const parent = state.frames.at(-1);

    if (parent !== undefined) {
      this.liftLowLink({ child: nodeId, parent: parent.nodeId, state });
    }
  }

  /** Propagates a finished child's low link into its parent. */
  private liftLowLink<NodeId>(args: {
    child: NodeId;
    parent: NodeId;
    state: TarjanState<NodeId>;
  }): void {
    // Both nodes were opened before this runs, so both entries exist; the
    // fallback is what `Map.get` returning `T | undefined` costs, not a case
    // the traversal can reach.
    const parentLow = args.state.lowLink.get(args.parent) ?? INITIAL_LOW_LINK;
    const childLow = args.state.lowLink.get(args.child) ?? INITIAL_LOW_LINK;

    args.state.lowLink.set(args.parent, Math.min(parentLow, childLow));
  }

  /** Records the discovery order of a node and pushes it onto the stack. */
  private openNode<NodeId>(args: {
    nodeId: NodeId;
    state: TarjanState<NodeId>;
  }): void {
    const { nodeId, state } = args;

    state.order.set(nodeId, state.sequence);
    state.lowLink.set(nodeId, state.sequence);
    state.sequence += 1;
    state.pending.push(nodeId);
    state.onStack.add(nodeId);
    state.frames.push({ nodeId, successorIndex: 0 });
  }

  /** Advances the traversal by one step from the given frame. */
  private step<NodeId>(args: {
    frame: TraversalFrame<NodeId>;
    graph: DirectedGraph<NodeId>;
    state: TarjanState<NodeId>;
  }): void {
    const { frame, graph, state } = args;
    const successors = graph.successorsByNode.get(frame.nodeId) ?? [];

    if (frame.successorIndex >= successors.length) {
      this.finishFrame({ nodeId: frame.nodeId, state });

      return;
    }

    const successor = successors[frame.successorIndex];
    frame.successorIndex += 1;

    if (successor !== undefined) {
      this.visitSuccessor({ parentId: frame.nodeId, state, successor });
    }
  }

  /** Descends into one successor, or folds it back if already seen. */
  private visitSuccessor<NodeId>(args: {
    parentId: NodeId;
    state: TarjanState<NodeId>;
    successor: NodeId;
  }): void {
    const { parentId, state, successor } = args;

    if (!state.order.has(successor)) {
      this.openNode({ nodeId: successor, state });

      return;
    }

    if (state.onStack.has(successor)) {
      this.liftLowLink({ child: successor, parent: parentId, state });
    }
  }

  // 🌎 Public Methods

  /** Lifts the node-level edges onto the condensed components. */
  public buildSuccessors<NodeId>(args: {
    componentIdByNode: ReadonlyMap<NodeId, number>;
    graph: DirectedGraph<NodeId>;
    memberIdsByComponent: readonly (readonly NodeId[])[];
  }): ReadonlySet<number>[] {
    return args.memberIdsByComponent.map((members, componentId) => {
      const successors = new Set<number>();
      // Depth ties go to the first successor, so the order must not depend on
      // where the walk entered a cycle.
      const ordered = members.toSorted((first, second) =>
        String(first).localeCompare(String(second)),
      );

      for (const member of ordered) {
        for (const successorId of args.graph.successorsByNode.get(member) ??
          []) {
          const target = args.componentIdByNode.get(successorId);

          if (target !== undefined && target !== componentId) {
            successors.add(target);
          }
        }
      }

      return successors;
    });
  }

  /** Condenses the graph, returning components in reverse topological order. */
  public condense<NodeId>(args: {
    graph: DirectedGraph<NodeId>;
    nodeIds: Iterable<NodeId, undefined, undefined>;
  }): CondensedGraph<NodeId> {
    const state: TarjanState<NodeId> = {
      componentIdByNode: new Map(),
      frames: [],
      lowLink: new Map(),
      memberIdsByComponent: [],
      onStack: new Set(),
      order: new Map(),
      pending: [],
      sequence: 0,
    };

    for (const nodeId of args.nodeIds) {
      if (state.order.has(nodeId)) {
        continue;
      }

      this.openNode({ nodeId, state });

      for (
        let frame = state.frames.at(-1);
        frame !== undefined;
        frame = state.frames.at(-1)
      ) {
        this.step({ frame, graph: args.graph, state });
      }
    }

    return {
      componentIdByNode: state.componentIdByNode,
      memberIdsByComponent: state.memberIdsByComponent,
      successorsByComponent: this.buildSuccessors({
        componentIdByNode: state.componentIdByNode,
        graph: args.graph,
        memberIdsByComponent: state.memberIdsByComponent,
      }),
    };
  }
}
