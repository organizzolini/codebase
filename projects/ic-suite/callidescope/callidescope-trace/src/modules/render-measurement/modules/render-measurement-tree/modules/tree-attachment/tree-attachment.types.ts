// 🏷️ Types

import type { ReactNode } from "@callidescope/core";

/** Identifies one node on the path from the template roots to a slot. */
export interface RenderTreePathSegment {
  readonly index: number;
  readonly node: ReactNode;
}

/** One pending render node and its path through the immutable template tree. */
export interface RenderTreeSearchStack {
  readonly next: RenderTreeSearchStack | undefined;
  readonly node: ReactNode;
  readonly path: readonly RenderTreePathSegment[];
}
