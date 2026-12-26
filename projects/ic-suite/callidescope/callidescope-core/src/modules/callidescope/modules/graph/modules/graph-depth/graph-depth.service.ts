import { Injectable } from "@nestjs/common";

import type {
  ComponentDepth,
  DepthMeasurement,
  MeasureDepthArguments,
} from "../../graph.types";

/**
 * Measures the longest path below every strongly connected component.
 *
 * The traversal is iterative and post-order. Because it runs on the
 * condensation, which is acyclic, a memo entry is final once written — there is
 * no path along which a node could be revisited and get a different answer.
 */
@Injectable()
export class GraphDepthService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Folds every successor's result into one component's own. */
  private combine(args: {
    memberCount: number;
    memo: readonly ComponentDepth[];
    reachesUnresolved: boolean;
    successors: ReadonlySet<number>;
  }): ComponentDepth {
    const deepest = this.foldSuccessors({
      memo: args.memo,
      successors: args.successors,
    });

    // A cycle costs its member count once; no finite number describes the
    // paths available after it repeats.
    return {
      deepestSuccessor: deepest.successor,
      depth: args.memberCount + deepest.depth,
      reachesUnresolved: args.reachesUnresolved || deepest.reachesUnresolved,
    };
  }

  /** Picks the deepest successor of one component out of the memo. */
  private foldSuccessors(args: {
    memo: readonly ComponentDepth[];
    successors: ReadonlySet<number>;
  }): {
    depth: number;
    reachesUnresolved: boolean;
    successor: number | undefined;
  } {
    let depth = 0;
    let reachesUnresolved = false;
    let successor: number | undefined;

    for (const candidate of args.successors) {
      const resolved = args.memo.at(candidate);

      if (resolved === undefined) {
        continue;
      }

      reachesUnresolved = reachesUnresolved || resolved.reachesUnresolved;

      if (resolved.depth > depth) {
        depth = resolved.depth;
        successor = candidate;
      }
    }

    return { depth, reachesUnresolved, successor };
  }

  /** True when any member of a component holds an unfollowable call. */
  private hasUnresolved<NodeId>(args: {
    memberIds: readonly NodeId[];
    unresolvedNodeIds: ReadonlySet<NodeId>;
  }): boolean {
    return args.memberIds.some((memberId) =>
      args.unresolvedNodeIds.has(memberId),
    );
  }

  // 🌎 Public Methods

  /** Measures every component, deepest-first, in one iterative pass. */
  public measure<NodeId>(
    args: MeasureDepthArguments<NodeId>,
  ): DepthMeasurement {
    const { condensed } = args;
    const byComponent: ComponentDepth[] = [];

    // Tarjan emits components in reverse topological order, so every successor
    // of a component has already been emitted by the time it is reached. One
    // forward sweep is therefore enough — no traversal, no recursion — and
    // every slot is filled before anything reads it.
    for (const memberIds of condensed.memberIdsByComponent) {
      byComponent.push(
        this.combine({
          memberCount: memberIds.length,
          memo: byComponent,
          reachesUnresolved: this.hasUnresolved({
            memberIds,
            unresolvedNodeIds: args.unresolvedNodeIds ?? new Set(),
          }),
          successors:
            condensed.successorsByComponent.at(byComponent.length) ??
            new Set<number>(),
        }),
      );
    }

    return { byComponent };
  }
}
