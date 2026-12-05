// 🏷️ Types

import type { RenderNode } from "@callidescope/core";

/** Identifies one node on the path from the template roots to a slot. */
export interface RenderTreePathSegment {
  readonly index: number;
  readonly node: RenderNode;
}

/** One pending render node and its path through the immutable template tree. */
export interface RenderTreeSearchStack {
  readonly next: RenderTreeSearchStack | undefined;
  readonly node: RenderNode;
  readonly path: readonly RenderTreePathSegment[];
}
