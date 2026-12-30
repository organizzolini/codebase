// 🏷️ Types

import type { DiscoveredCallable } from "../../../callables/callables.types";
import type { UnresolvedCallableAddress } from "../../../callables/modules/callable-address/callable-address.types";
import type { CallGraph } from "../graph/graph.types";
import type { ResolvedCallidescopeEntryPoints } from "@callidescope/input";
import type { CallableId, EntryPointKind } from "@callidescope/interface";

/** What a pass that reads a project's rules works over. */
export interface ClassificationPassArguments extends EntryPointPassArguments {
  /** The rules for a project the workspace configuration speaks for. */
  readonly defaultRules: ProjectEntryRules;
  readonly rulesByProject: ReadonlyMap<string, ProjectEntryRules>;
}

/** A callable a framework, a runtime, or nothing at all calls. */
export interface EntryPoint {
  readonly callableId: CallableId;
  readonly kind: EntryPointKind;
}

/** The roots a run will measure depth from. */
export interface EntryPointCollection {
  /** Callable IDs resolved from configured address entries, including ones an earlier rule already rooted. */
  readonly addressCallableIds: readonly CallableId[];
  readonly entryPoints: readonly EntryPoint[];
  /** Declared addresses naming no callable, or more than one. Returned, not skipped: a silently dropped root loosens the gate. */
  readonly unresolvedAddresses: readonly UnresolvedEntryPointAddress[];
}

/** Run arguments, plus the roots and claims passes accumulate. */
export interface EntryPointPassArguments {
  /** Every address that resolved, whether or not another rule already claimed it. */
  readonly addressCallableIds: Set<CallableId>;
  /** Callables some pass has already rooted, so no later one roots them twice. */
  readonly claimed: Set<CallableId>;
  readonly entryPoints: EntryPoint[];
  readonly resolveArguments: ResolveEntriesArguments;
}

/** Entry-point rules, with decorator names in a set, built once. */
export interface ProjectEntryRules {
  readonly decorators: ReadonlySet<string>;
  readonly includeExports: boolean;
  readonly includeOrphans: boolean;
}

/** Arguments for deciding which callables root a call stack. */
export interface ResolveEntriesArguments {
  /** Where to find a declared address's file when its own path resolves nothing. */
  readonly addressRenames?: ReadonlyMap<string, string> | undefined;
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
  /**
   * The rules a project with no configuration of its own is judged by — the
   * workspace configuration's.
   */
  readonly entryPoints: ResolvedCallidescopeEntryPoints;
  /**
   * The rules a project declared for itself, keyed by project name. A project
   * absent here is judged by `entryPoints`.
   */
  readonly entryPointsByProject: ReadonlyMap<
    string,
    ResolvedCallidescopeEntryPoints
  >;
  readonly graph: CallGraph;
  readonly workspaceRoot: string;
}

/** A declared entry-point address that did not name exactly one callable. */
export interface UnresolvedEntryPointAddress {
  readonly address: string;
  /**
   * The project whose configuration declared it. Absent when the workspace
   * configuration did, which has no project to name.
   */
  readonly projectName: string | undefined;
  /** Why it named no single callable, and what it could have meant instead. */
  readonly resolution: UnresolvedCallableAddress;
}
