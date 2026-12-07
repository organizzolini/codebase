import { Injectable } from "@nestjs/common";

import type {
  GraphEdgesCycleFrame,
  GraphEdgesCycleSearch,
  GraphEdgesEdge,
  GraphEdgesVertex,
} from "../../render-edges.types";

/**
 * Finds the cycles among a graph's edges.
 */
@Injectable()
export class RenderEdgesCyclesService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Orders two strings by code unit, the order `toSorted()` gives without a comparator. */
  private compareText(first: string, second: string): number {
    if (first === second) return 0;
    return first < second ? -1 : 1;
  }

  /** Numbers `vertex` in visit order, stacks it, and opens a frame to walk its targets. */
  private enterVertex(
    search: GraphEdgesCycleSearch,
    vertex: GraphEdgesVertex,
  ): void {
    vertex.index = search.count;
    vertex.lowest = search.count;
    vertex.onStack = true;
    search.count += 1;
    search.stack.push(vertex);
    search.frames.push({ next: 0, vertex });
  }

  /** Closes `frame`'s vertex, taking its component off the stack and keeping it when it is a cycle. */
  private leaveVertex(
    search: GraphEdgesCycleSearch,
    { vertex }: GraphEdgesCycleFrame,
  ): void {
    search.frames.pop();
    const parent = search.frames.at(-1);
    if (parent !== undefined) {
      parent.vertex.lowest = Math.min(parent.vertex.lowest, vertex.lowest);
    }
    if (vertex.lowest !== vertex.index) return;

    const component = search.stack.splice(search.stack.lastIndexOf(vertex));
    const names: string[] = [];
    for (const member of component) {
      member.onStack = false;
      names.push(member.name);
    }
    if (component.length > 1 || vertex.targets.includes(vertex)) {
      search.cycles.push(names);
    }
  }

  /** Walks the next target of `frame`'s vertex, or closes the vertex when it has none left. */
  private stepFrame(
    search: GraphEdgesCycleSearch,
    frame: GraphEdgesCycleFrame,
  ): void {
    const child = frame.vertex.targets[frame.next];
    if (child === undefined) {
      this.leaveVertex(search, frame);
      return;
    }

    frame.next += 1;
    if (child.index === undefined) {
      this.enterVertex(search, child);
    } else if (child.onStack) {
      frame.vertex.lowest = Math.min(frame.vertex.lowest, child.index);
    }
  }

  // 🌎 Public Methods

  /**
   * The cycles among `edges`, each as its sorted node names, ordered by first node.
   * Iterative, so long chains cannot overflow the stack.
   */
  findEdgesCycles(
    edges: readonly Pick<GraphEdgesEdge, "source" | "target">[],
  ): string[][] {
    const vertices = new Map<string, GraphEdgesVertex>();
    const vertexOf = (name: string): GraphEdgesVertex => {
      const existing = vertices.get(name);
      if (existing !== undefined) return existing;
      const created: GraphEdgesVertex = {
        index: undefined,
        lowest: 0,
        name,
        onStack: false,
        targets: [],
      };
      vertices.set(name, created);
      return created;
    };
    for (const { source, target } of edges) {
      vertexOf(source).targets.push(vertexOf(target));
    }

    const search: GraphEdgesCycleSearch = {
      count: 0,
      cycles: [],
      frames: [],
      stack: [],
    };
    for (const vertex of vertices.values()) {
      if (vertex.index === undefined) {
        this.enterVertex(search, vertex);
        for (
          let frame = search.frames.at(-1);
          frame !== undefined;
          frame = search.frames.at(-1)
        ) {
          this.stepFrame(search, frame);
        }
      }
    }

    return search.cycles
      .map((cycle) => cycle.toSorted())
      .toSorted((first, second) =>
        this.compareText(first.join("\u0000"), second.join("\u0000")),
      );
  }
}
