// 🏷️ Types

import type { NxProject } from "../../../../../../../neighborhood/neighborhood.types";
import type {
  Measured,
  MeasurementContext,
} from "../../../../../measurement/measurement.types";
import type {
  ProjectSelection,
  SideRequest,
} from "../../side-measurement.types";
import type { MeasuredEdge } from "@codependix/interface";

/** What resolving a selection against one checkout reads. */
export interface MatchSelectionArguments {
  readonly configurationPath: string;
  readonly selection: ProjectSelection;
  readonly workingDirectory: string;
}

/** One graph's edges, before its cycles are found. */
export type MeasuredEdges = readonly MeasuredEdge[];

/** What measuring one checkout reads. */
export interface MeasureSideArguments extends Pick<
  SideRequest,
  "configurationPath" | "directories" | "ownConfigurationPath"
> {
  readonly workingDirectory: string;
}

/** A project and its files' imports, whatever its language. */
export type ProjectImports = Measured<
  { readonly absoluteRoot: string; readonly name: string },
  {
    readonly edges: readonly {
      readonly source: string;
      readonly target: string;
    }[];
  }
>;

/** Everything the graph passes of one side share. */
export interface SideContext extends MeasurementContext {
  /** The projects covered. */
  readonly covered: NxProject[];
  /** Every project of the workspace. */
  readonly projects: NxProject[];
  readonly workingDirectory: string;
}
