import type { HclFile, HclNode } from "./modules/hcl-syntax/hcl-syntax.types";
import type { Node, Program } from "oxc-parser";

// 🏷️ Types

/** A node a selector hit, with the source it spans. */
export interface SyntaxMatch {
  end: number;
  node: SyntaxNode;
  start: number;
}

/** A node of either kind of tree. */
export type SyntaxNode = HclFile | HclNode | Node;

/** One source and the tree it parsed into. */
export type SyntaxTree =
  | { language: "hcl"; root: HclFile; source: string }
  | { language: "script"; root: Program; source: string };
