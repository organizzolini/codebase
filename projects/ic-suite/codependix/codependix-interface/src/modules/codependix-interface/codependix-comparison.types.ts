// 🏷️ Types

import type { CodependixGraphType } from "./codependix-interface.types";

/** How one set of cycling nodes gained or lost members. */
export interface ChangedCycle {
  /** What it gained. */
  readonly joined: readonly MeasuredNode[];
  /** What it lost. */
  readonly left: readonly MeasuredNode[];
  /** What it holds now. */
  readonly members: readonly MeasuredNode[];
}

/** What two measurements differ in. */
export interface CodependixComparison {
  readonly graphs: Readonly<Record<CodependixGraphType, ComparedGraph>>;
  /** The files of each project a file or module edge differs in, by name. */
  readonly projectFiles: Readonly<Record<string, ProjectFiles>>;
  /** The projects that only one side has, by name. */
  readonly projects: {
    readonly created: readonly string[];
    readonly deleted: readonly string[];
  };
}

/** A side's dependencies and cycles. */
export interface CodependixMeasurement {
  readonly graphs: Readonly<Record<CodependixGraphType, MeasuredGraph>>;
  /** The projects compared, on this side. */
  readonly projects: readonly MeasuredProject[];
}

/** What one graph differs in. */
export interface ComparedGraph {
  readonly created: readonly MeasuredEdge[];
  readonly cycles: {
    readonly changed: readonly ChangedCycle[];
    /** Each cycle's members, sorted. */
    readonly created: readonly (readonly MeasuredNode[])[];
    readonly deleted: readonly (readonly MeasuredNode[])[];
  };
  readonly deleted: readonly MeasuredEdge[];
}

/** One dependency of a graph. */
export interface MeasuredEdge {
  /** True for an Nx dependency declared in configuration alone. */
  readonly implicit?: boolean | undefined;
  readonly source: MeasuredNode;
  readonly target: MeasuredNode;
}

/** One graph's edges, and the sets of nodes that cycle. */
export interface MeasuredGraph {
  /** Each strongly connected set of nodes, members sorted. */
  readonly cycles: readonly (readonly MeasuredNode[])[];
  /** Each listed once. */
  readonly edges: readonly MeasuredEdge[];
}

/** An end of an edge. */
export interface MeasuredNode {
  /** The file declaring a NestJS module, from the workspace root. */
  readonly file?: string | undefined;
  /** A project, a module class, or a file from the workspace root. */
  readonly name: string;
  /** The project that declares it. */
  readonly project?: string | undefined;
}

/** A project a side holds. */
export interface MeasuredProject {
  readonly name: string;
  /** From the workspace root. */
  readonly root: string;
}

/** Where a project sits, and what it holds. */
export interface ProjectFiles {
  /** Its files that import or are imported, from the workspace root. */
  readonly files: readonly string[];
  /** From the workspace root. */
  readonly root: string;
}
