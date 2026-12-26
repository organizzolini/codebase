// 🏷️ Types

import type { DiscoveredCallable } from "../../../../../callables/callables.types";
import type { CallableId, SourceLocation } from "@callidescope/interface";
import type ts from "typescript";

/** Arguments for turning every callable's body into edges. */
export interface BuildEdgesArguments {
  readonly callablesById: ReadonlyMap<CallableId, DiscoveredCallable>;
  readonly excludeCallees: readonly string[];
  readonly includeConstructorEdges: boolean;
  readonly workspaceRoot: string;
}

/** One caller-to-callee edge, produced by one call site. */
export interface CallEdge {
  readonly calleeId: CallableId;
  readonly callerId: CallableId;
  readonly callSite: SourceLocation;
  /** Above one means a virtual dispatch: the call site had several targets. */
  readonly candidateCount: number;
  readonly resolution: EdgeResolution;
}

/** A call expression found inside one callable's own body. */
export interface CallSite {
  readonly expression: ts.CallExpression | ts.NewExpression;
  /** Function literals passed as arguments, each its own frame. */
  readonly functionArguments: readonly ts.SignatureDeclaration[];
}

/** Every edge a run resolved, and every call site it could not. */
export interface EdgeCollection {
  readonly edges: readonly CallEdge[];
  readonly unresolvedCalls: readonly UnresolvedCall[];
}

/** How a call site was resolved to its target. */
export type EdgeResolution =
  | "alias"
  | "callback"
  | "direct"
  | "implementation"
  | "super";

/** What resolving one call site produced. */
export interface ResolvedCallSite {
  readonly declarations: readonly ts.Declaration[];
  readonly reason: undefined | UnresolvedReason;
  readonly resolution: "alias" | "direct" | "implementation" | "super";
}

/** No-edge call site; depths through it are lower bounds. */
export interface UnresolvedCall {
  readonly calleeText: string;
  readonly callerId: CallableId;
  readonly callSite: SourceLocation;
  readonly reason: UnresolvedReason;
}

/** Why a call site produced no edge. */
export type UnresolvedReason =
  | "computed-member"
  | "dynamic-value"
  | "generic-parameter"
  | "no-implementation"
  | "no-symbol"
  | "too-many-implementations";
