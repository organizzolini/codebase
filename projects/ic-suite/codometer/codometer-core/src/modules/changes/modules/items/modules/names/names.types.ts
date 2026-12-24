import type {
  SyntaxMatch,
  SyntaxTree,
} from "../../../../../syntax/syntax.types";
import type { ResolvedCodometerChangeType } from "@codometer/input";

// 🏷️ Types

/** What `name` reads of one item. */
export interface NameArguments {
  /** The folder of the item's file, or the item itself when it is one. */
  folder: string;
  /** The declaration a selector hit; undefined for a file or folder. */
  match: SyntaxMatch | undefined;
  /** The file that declares the item, or its folder. */
  path: string;
  /** Undefined when nothing needed parsing, or nothing could be. */
  tree: SyntaxTree | undefined;
  type: ResolvedCodometerChangeType["name"];
}
