// 🏷️ Types

import type {
  CallableCollection,
  DiscoveredCallable,
} from "../callables/callables.types";
import type { RenderNode } from "@callidescope/core";
import type ts from "typescript";

/** Arguments for reading one component's render template. */
export interface CollectTemplateArguments {
  readonly callable: DiscoveredCallable;
  readonly collection: CallableCollection;
}

/** One queued AST node and its nearest rendered parent. */
export interface RenderWalkFrame {
  readonly children: RenderNode[];
  readonly node: ts.Node;
  readonly parent: RenderNode | undefined;
}
