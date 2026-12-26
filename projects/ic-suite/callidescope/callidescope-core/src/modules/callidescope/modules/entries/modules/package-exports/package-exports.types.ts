// 🏷️ Types

import type { DiscoveredCallable } from "../../../../../callables/callables.types";
import type { ProjectProgram } from "../../../../../program/program.types";
import type { CallableId } from "@callidescope/interface";
import type ts from "typescript";

/** Arguments for finding the callables a run's packages export. */
export interface CollectExportsArguments {
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
  readonly workspaceRoot: string;
}

/** What one project's walk over its exports reads and accumulates. */
export interface ExportWalk {
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
  readonly checker: ts.TypeChecker;
  readonly exportedIds: Set<CallableId>;
  readonly projectName: string;
  readonly workspaceRoot: string;
}

/** Arguments for listing the source files a project's `exports` names. */
export interface ListExportedFilesArguments {
  readonly projectProgram: ProjectProgram;
  readonly workspaceRoot: string;
}

/** One `exports` subpath and the file paths it names, none when closed. */
export interface SubpathTarget {
  readonly files: readonly string[];
  readonly subpath: string;
}
