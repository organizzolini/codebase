// 🏷️ Types

import type {
  CallableCollection,
  DiscoveredCallable,
} from "../callables/callables.types";
import type { ReactNode } from "@callidescope/core";
import type ts from "typescript";

/** Arguments for reading one component's render template. */
export interface CollectTemplateArguments {
  readonly callable: DiscoveredCallable;
  readonly collection: CallableCollection;
}

/** One queued AST node and its nearest rendered parent. */
export interface RenderWalkFrame {
  readonly children: ReactNode[];
  readonly node: ts.Node;
  readonly parent: ReactNode | undefined;
}
