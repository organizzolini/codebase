import { Injectable } from "@nestjs/common";

import type {
  RenderTreePathSegment,
  RenderTreeSearchStack,
} from "./tree-attachment.types";
import type { RenderNode } from "@callidescope/core";

/** Attaches JSX children to the matching immutable template node. */
@Injectable()
export class TreeAttachmentService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Finds the slot by identity without recursing through the template tree. */
  private findSlotPath(args: {
    roots: readonly RenderNode[];
    slot: RenderNode;
  }): readonly RenderTreePathSegment[] | undefined {
    let stack: RenderTreeSearchStack | undefined;

    for (const [reverseIndex, node] of args.roots.toReversed().entries()) {
      stack = {
        next: stack,
        node,
        path: [{ index: args.roots.length - reverseIndex - 1, node }],
      };
    }

    while (stack !== undefined) {
      const current = stack;
      stack = current.next;

      if (current.node === args.slot) {
        return current.path;
      }

      for (const [reverseIndex, child] of current.node.children
        .toReversed()
        .entries()) {
        stack = {
          next: stack,
          node: child,
          path: [
            ...current.path,
            {
              index: current.node.children.length - reverseIndex - 1,
              node: child,
            },
          ],
        };
      }
    }

    return undefined;
  }

  // 🌎 Public Methods

  /** Attaches children at the selected slot, preserving other node identities. */
  public attachChildren(args: {
    children: readonly RenderNode[];
    roots: readonly RenderNode[];
    slot: "root" | RenderNode;
  }): { found: boolean; roots: readonly RenderNode[] } {
    if (args.slot === "root") {
      return { found: true, roots: [...args.roots, ...args.children] };
    }

    const path = this.findSlotPath({ roots: args.roots, slot: args.slot });

    if (path === undefined) {
      return { found: false, roots: args.roots };
    }

    const roots = [...args.roots];
    let siblings = roots;

    for (const [depth, segment] of path.entries()) {
      const children =
        depth === path.length - 1
          ? [...segment.node.children, ...args.children]
          : [...segment.node.children];

      siblings[segment.index] = { ...segment.node, children };
      siblings = children;
    }

    return { found: true, roots };
  }
}
