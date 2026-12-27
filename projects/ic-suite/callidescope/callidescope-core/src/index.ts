// 📤 Exports
export type {
  CallableCollection,
  CallableDeclaration,
  CallableKind,
  CallableNode,
  DiscoveredCallable,
} from "./modules/callables/callables.types";
export { CallableAddressService as AddressService } from "./modules/callables/modules/callable-address/callable-address.service";
export type {
  CallableAddressCandidate,
  CallableAddressResolution,
  ResolveAddressArguments,
  UnresolvedCallableAddress,
} from "./modules/callables/modules/callable-address/callable-address.types";
export { CallidescopeModule } from "./modules/callidescope/callidescope.module";
export { CallidescopeService } from "./modules/callidescope/callidescope.service";
export type {
  CallidescopeMeasurement,
  LocateOutcome,
  MeasureArguments,
  RenderResult,
  RunRejection,
} from "./modules/callidescope/callidescope.types";
export { AddressLookupModule } from "./modules/callidescope/modules/address-lookup/address-lookup.module";
export { AddressLookupService } from "./modules/callidescope/modules/address-lookup/address-lookup.service";
export type {
  LocatedWorkspace,
  LocateResult,
} from "./modules/callidescope/modules/address-lookup/address-lookup.types";
export type { UnresolvedEntryPointAddress } from "./modules/callidescope/modules/entries/entries.types";
export type { CallGraph } from "./modules/callidescope/modules/graph/graph.types";
export type {
  CallEdge,
  EdgeResolution,
  UnresolvedCall,
  UnresolvedReason,
} from "./modules/callidescope/modules/graph/modules/edges/edges.types";
export { LimitsModule } from "./modules/callidescope/modules/limits/limits.module";
export { LimitsService } from "./modules/callidescope/modules/limits/limits.service";
export type {
  LimitsListing,
  ListLimitsArguments,
  ListResult,
  ProjectLimitRow,
} from "./modules/callidescope/modules/limits/limits.types";
export { RunModule } from "./modules/callidescope/modules/run/run.module";
export { RunService } from "./modules/callidescope/modules/run/run.service";
export type {
  PlanResult,
  PlanTraceArguments,
  PrepareArguments,
  PreparedRun,
  PrepareResult,
  RenderMarkdownArguments,
  TracedRunArguments,
} from "./modules/callidescope/modules/run/run.types";
export { NOTHING_CHANGED } from "./modules/comparison/comparison.constants";
export { NothingComparedError } from "./modules/comparison/modules/branch-comparison/branch-comparison.constants";
export { BranchComparisonModule } from "./modules/comparison/modules/branch-comparison/branch-comparison.module";
export { BranchComparisonService } from "./modules/comparison/modules/branch-comparison/branch-comparison.service";
export type { CompareReferencesArguments } from "./modules/comparison/modules/branch-comparison/branch-comparison.types";
export { ProgramConfigurationError } from "./modules/program/program.constants";
export type { ProjectProgram } from "./modules/program/program.types";
export { FileFilterService } from "./modules/workspace/file-filter.service";
export { TracedProjectsModule } from "./modules/workspace/modules/traced-projects/traced-projects.module";
export { TracedProjectsService } from "./modules/workspace/modules/traced-projects/traced-projects.service";
export type {
  TracedProjects,
  TracedProjectsArguments,
} from "./modules/workspace/modules/traced-projects/traced-projects.types";
export { WorkspaceModule } from "./modules/workspace/workspace.module";
export type {
  BuildExclusionsArguments,
  BuildProjectFileFilterArguments,
  FileFilter,
  WorkspaceProject,
} from "./modules/workspace/workspace.types";
