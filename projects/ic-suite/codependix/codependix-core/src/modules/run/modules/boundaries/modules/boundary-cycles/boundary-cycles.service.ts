import { Injectable } from "@nestjs/common";

import type {
  BoundaryCycle,
  BoundaryEdge,
  ComponentWalkState,
  CycleWalkState,
  FindCyclesArguments,
} from "../../boundaries.types";

/**
 * Finds the cycles in a graph within a node set. Cycles are a rule kind of their own because
 * no single-file rule can see them. Scoped to a node set, so a directory's rule ignores
 * unrelated cycles. One cycle is reported per distinct node set.
 */
@Injectable()
export class BoundaryCyclesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds the outgoing-edge map, keeping only edges inside the node set. */
  private buildAdjacency(args: {
    edges: readonly BoundaryEdge[];
    nodeIds: ReadonlySet<string>;
  }): Map<string, string[]> {
    const adjacency = new Map<string, string[]>();

    for (const edge of args.edges) {
      if (!args.nodeIds.has(edge.source) || !args.nodeIds.has(edge.target)) {
        continue;
      }

      const targets = adjacency.get(edge.source) ?? [];

      targets.push(edge.target);
      adjacency.set(edge.source, targets);
    }

    for (const [source, targets] of adjacency) {
      adjacency.set(source, targets.toSorted());
    }

    return adjacency;
  }

  /**
   * The node set a cycle spans. Two walks over the same nodes are one finding, not one per rotation.
   */
  private buildCycleKey(path: readonly string[]): string {
    return [...new Set(path)].toSorted().join(">");
  }

  /**
   * Tarjan's step: the earliest node this one reaches, gathering a component where none is earlier.
   */
  private connect(node: string, state: ComponentWalkState): number {
    const order = state.orders.size;
    let low = order;

    state.orders.set(node, order);
    state.open.add(node);

    for (const next of state.adjacency.get(node) ?? []) {
      const seen = state.orders.get(next);

      if (seen === undefined) {
        low = Math.min(low, this.connect(next, state));
      } else if (state.open.has(next)) {
        low = Math.min(low, seen);
      }
    }

    if (low === order) {
      const nodes = [...state.open];
      const members = nodes.slice(nodes.indexOf(node));

      for (const member of members) state.open.delete(member);

      if (members.length > 1) state.components.push(members.toSorted());
    }

    return low;
  }

  /** Records the cycle closed by walking back to a node already on the path. */
  private recordCycle(args: {
    source: string;
    state: CycleWalkState;
    target: string;
  }): void {
    const { source, state, target } = args;
    const path = [...state.stack.slice(state.stack.indexOf(target)), target];
    const key = this.buildCycleKey(path);

    if (state.keys.has(key)) {
      return;
    }

    state.keys.add(key);
    state.cycles.push({ path, source, target });
  }

  /** Walks one node's subtree depth-first, recording every cycle it closes. */
  private walk(args: {
    adjacency: Map<string, string[]>;
    node: string;
    state: CycleWalkState;
  }): void {
    const { adjacency, node, state } = args;

    state.onStack.add(node);
    state.stack.push(node);

    for (const next of adjacency.get(node) ?? []) {
      if (state.onStack.has(next)) {
        this.recordCycle({ source: node, state, target: next });
        continue;
      }

      if (!state.visited.has(next)) {
        this.walk({ adjacency, node: next, state });
      }
    }

    state.stack.pop();
    state.onStack.delete(node);
    state.visited.add(node);
  }

  // 🌎 Public Methods

  /**
   * Every strongly connected set of two or more nodes, members sorted, in the order of their first member.
   */
  public findComponents(edges: readonly BoundaryEdge[]): string[][] {
    const nodeIds = new Set(
      edges.flatMap(({ source, target }) => [source, target]),
    );
    const state: ComponentWalkState = {
      adjacency: this.buildAdjacency({ edges, nodeIds }),
      components: [],
      open: new Set(),
      orders: new Map(),
    };

    for (const node of [...nodeIds].toSorted()) {
      if (!state.orders.has(node)) this.connect(node, state);
    }

    return state.components.toSorted(([first = ""], [second = ""]) =>
      first.localeCompare(second),
    );
  }

  /**
   * Every cycle inside the given node set. Nodes are walked in sorted order, so output is stable.
   */
  public findCycles(args: FindCyclesArguments): BoundaryCycle[] {
    const adjacency = this.buildAdjacency(args);
    const state: CycleWalkState = {
      cycles: [],
      keys: new Set(),
      onStack: new Set(),
      stack: [],
      visited: new Set(),
    };

    for (const node of [...args.nodeIds].toSorted()) {
      if (!state.visited.has(node)) {
        this.walk({ adjacency, node, state });
      }
    }

    return state.cycles;
  }
}
