// 🏷️ Types

import type { ProjectProgram } from "../program/program.types";
import type { FileFilter } from "../workspace/workspace.types";
import type { CallableId, SourceLocation } from "@callidescope/interface";
import type ts from "typescript";

/** Everything the walk over owned files produced. */
export interface CallableCollection {
  readonly byId: ReadonlyMap<CallableId, DiscoveredCallable>;
  readonly fileCount: number;
  /** How many files each project contributed, for its own report. */
  readonly fileCountByProject: ReadonlyMap<string, number>;
}

/** Any declaration the tool treats as a frame on a call stack. */
export type CallableDeclaration =
  | ts.ArrowFunction
  | ts.ConstructorDeclaration
  | ts.FunctionDeclaration
  | ts.FunctionExpression
  | ts.GetAccessorDeclaration
  | ts.MethodDeclaration
  | ts.SetAccessorDeclaration;

/** The declaration shape a callable was found as. */
export type CallableKind =
  | "accessor"
  | "arrow-property"
  | "callback"
  | "constructor"
  | "function"
  | "method"
  | "module"
  | "object-literal-method";

/** One function-like declaration in the workspace. */
export interface CallableNode {
  readonly displayName: string;
  readonly enclosingTypeName: string | undefined;
  readonly id: CallableId;
  readonly kind: CallableKind;
  readonly location: SourceLocation;
  readonly memberName: string;
  readonly projectName: string;
  readonly statementCount: number;
}

/** Arguments for collecting every callable a run will trace. */
export interface CollectCallablesArguments {
  readonly fileFilter: FileFilter;
  /** What a project that declared no entry-point rules of its own is judged by. */
  readonly includeTests: boolean;
  /** Each project's own answer on tests, keyed by project name. A project absent here is judged by `includeTests`. */
  readonly includeTestsByProject: ReadonlyMap<string, boolean>;
  readonly ownerByFilePath: ReadonlyMap<string, ProjectProgram>;
  /** Folder names whose files count as tests. */
  readonly testFolders: readonly string[];
  readonly workspaceRoot: string;
}

/** Arguments for naming one declaration. */
export interface DescribeCallableArguments {
  readonly declaration: CallableDeclaration;
  readonly projectProgram: ProjectProgram;
  readonly workspaceRelativePath: string;
}

/** One discovered callable, kept alongside the node it was found at. */
export interface DiscoveredCallable {
  readonly declaration: CallableDeclaration;
  readonly node: CallableNode;
  readonly projectProgram: ProjectProgram;
}
