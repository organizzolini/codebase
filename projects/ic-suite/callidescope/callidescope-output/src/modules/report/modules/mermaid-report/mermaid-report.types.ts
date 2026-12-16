// 🏷️ Types

import type { CallableId } from "@callidescope/interface";

/** A diagram under construction. Mutable, since stacks add nodes and edges. */
export interface MermaidDiagram {
  readonly edges: Set<string>;
  readonly identifiersByCallable: Map<CallableId, string>;
  readonly nodes: string[];
}
