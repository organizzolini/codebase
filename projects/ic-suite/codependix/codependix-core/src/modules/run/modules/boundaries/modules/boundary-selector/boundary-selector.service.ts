import path from "node:path";

import { Injectable } from "@nestjs/common";

import type { BoundaryNode } from "../../boundaries.types";
import type { CodependixBoundarySelector } from "@codependix/interface";

/**
 * Decides which nodes a rule's selector claims. Has no opinion about rules: a selector and a node
 * go in, a yes or no comes out. Both rule kinds use it, and so could anything asking what a rule covers.
 */
@Injectable()
export class BoundarySelectorService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether any of a node's values matches a list of globs, as one tag of many suffices. A selector naming an attribute the level lacks
   * matches nothing, not everything.
   */
  private matchesGlobs(
    values: readonly (string | undefined)[],
    globs: readonly string[] | undefined,
  ): boolean {
    if (globs === undefined) return true;

    for (const value of values) {
      if (value === undefined) continue;

      // Node's `**` skips a name starting with a dot, so not the root's.
      const isMatched = globs.some(
        (glob) =>
          path.matchesGlob(value, glob) ||
          (value === "." && path.matchesGlob("", glob)),
      );

      if (isMatched) return true;
    }

    return false;
  }

  // 🌎 Public Methods

  /**
   * Whether a selector claims a node. Every stated field must match, so the fields narrow each other.
   * Within a field, one glob suffices.
   */
  public matches(
    node: BoundaryNode,
    selector: CodependixBoundarySelector,
  ): boolean {
    return (
      this.matchesGlobs([node.id], selector.id) &&
      this.matchesGlobs([node.path], selector.path) &&
      this.matchesGlobs([node.project], selector.project) &&
      this.matchesGlobs(node.tags ?? [], selector.tags)
    );
  }

  /**
   * The ids of every node a selector claims. An undefined selector claims all nodes;
   * the configuration schema refuses an empty one.
   */
  public selectIds(
    nodes: readonly BoundaryNode[],
    selector: CodependixBoundarySelector | undefined,
  ): Set<string> {
    if (selector === undefined) {
      return new Set(nodes.map((node) => node.id));
    }

    return new Set(
      nodes
        .filter((node) => this.matches(node, selector))
        .map((node) => node.id),
    );
  }
}
