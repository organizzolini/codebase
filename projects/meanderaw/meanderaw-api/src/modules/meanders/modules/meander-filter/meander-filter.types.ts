// 🏷️ Types

import type {
  MeanderFilterGroup,
  MeanderFilterRule,
} from "../meander-filter-plan/meander-filter-plan.types";
import type { Characteristic } from "@codebase/meanderaw-db";

/** A boolean SQL expression over the meanders table, aliased `meander`. */
export interface CompiledMeanderFilter {
  readonly catalog: ReadonlyMap<string, Characteristic>;
  /** Identifies the tree, so a cursor can be bound to it. */
  readonly hash: string;
  readonly parameters: Record<string, unknown>;
  readonly tree: MeanderFilterGroup;
  readonly where: string;
}

/** What a compile pass carries: the catalog and bound parameters. */
export interface MeanderFilterContext {
  readonly catalog: ReadonlyMap<string, Characteristic>;
  readonly driver: MeanderFilterRule | null;
  readonly parameters: Record<string, unknown>;
}

/** The kind of value a field holds. */
export type MeanderFilterKind = "boolean" | "number" | "text";
