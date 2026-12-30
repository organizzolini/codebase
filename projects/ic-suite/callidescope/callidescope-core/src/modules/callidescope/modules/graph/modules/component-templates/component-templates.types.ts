// 🏷️ Types

import type {
  CallableCollection,
  DiscoveredCallable,
} from "../../../../../callables/callables.types";
import type { ReactNode } from "../../graph.types";
import type ts from "typescript";

/** Arguments for reading one component's JSX template. */
export interface CollectComponentTemplateArguments {
  readonly callable: DiscoveredCallable;
  readonly collection: CallableCollection;
}

/** One queued AST node and its nearest component-tree parent. */
export interface ComponentWalkFrame {
  readonly children: ReactNode[];
  readonly node: ts.Node;
  readonly parent: ReactNode | undefined;
}
