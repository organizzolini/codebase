export { CallableIdentityService } from "./modules/callables/callable-identity.service";
export { ANONYMOUS_MEMBER_NAME } from "./modules/callables/callables.constants";
export { CallablesModule } from "./modules/callables/callables.module";
export { CallablesService } from "./modules/callables/callables.service";
export type {
  CallableCollection,
  CallableDeclaration,
  CallableKind,
  CallableNode,
  CollectCallablesArguments,
  DescribeCallableArguments,
  DiscoveredCallable,
} from "./modules/callables/callables.types";
// 📤 Exports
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
  LocateOutcome,
  RenderResult,
  RunRejection,
  TraceArguments,
  TraceOutcome,
} from "./modules/callidescope/callidescope.types";
export { ADDRESS_NOT_FOUND_ADVICE } from "./modules/callidescope/modules/address-lookup/address-lookup.constants";
export { AddressLookupModule } from "./modules/callidescope/modules/address-lookup/address-lookup.module";
export { AddressLookupService } from "./modules/callidescope/modules/address-lookup/address-lookup.service";
export type {
  LocatedWorkspace,
  LocateResult,
} from "./modules/callidescope/modules/address-lookup/address-lookup.types";
export {
  BARREL_FILE_SUFFIX,
  BOOTSTRAP_FILE_SUFFIX,
  BOOTSTRAP_FUNCTION_NAMES,
  COMMAND_RUNNER_METHOD_NAME,
  LIFECYCLE_METHOD_NAMES,
} from "./modules/callidescope/modules/entries/entries.constants";
export { EntriesModule } from "./modules/callidescope/modules/entries/entries.module";
export { EntriesService } from "./modules/callidescope/modules/entries/entries.service";
export type {
  EntryPoint,
  EntryPointCollection,
  ResolveEntriesArguments,
  UnresolvedEntryPointAddress,
} from "./modules/callidescope/modules/entries/entries.types";
export { LimitsModule } from "./modules/callidescope/modules/limits/limits.module";
export { LimitsService } from "./modules/callidescope/modules/limits/limits.service";
export type {
  LimitsListing,
  ListLimitsArguments,
  ListResult,
  ProjectLimitRow,
} from "./modules/callidescope/modules/limits/limits.types";
export { ReportBuilderModule } from "./modules/callidescope/modules/report-builder/report-builder.module";
export { ReportBuilderService } from "./modules/callidescope/modules/report-builder/report-builder.service";
export type { BuildProjectReportsArguments } from "./modules/callidescope/modules/report-builder/report-builder.types";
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
export { MAXIMUM_IMPLEMENTATION_CANDIDATES } from "./modules/classes/classes.constants";
export { ClassesModule } from "./modules/classes/classes.module";
export { ClassesService } from "./modules/classes/classes.service";
export type {
  BuildHierarchyArguments,
  ImplementationLookup,
} from "./modules/classes/classes.types";
export { ExternalService } from "./modules/classes/modules/external/external.service";
export { GraphModule } from "./modules/graph/graph.module";
export { GraphService } from "./modules/graph/graph.service";
export type {
  AssembleCallableGraphArguments,
  CallGraph,
  ComponentDepth,
  CondensedGraph,
  DepthMeasurement,
  DirectedGraph,
  MeasureDepthArguments,
  MeasureReactArguments,
  MeasureReactCollectionArguments,
  ReactRootGroup,
} from "./modules/graph/graph.types";
export { CallableBreadthService } from "./modules/graph/modules/callable-breadth/callable-breadth.service";
export { MAXIMUM_CALL_ADDRESS_STACKS } from "./modules/graph/modules/callable-depth/callable-depth.constants";
export { CallableDepthService } from "./modules/graph/modules/callable-depth/callable-depth.service";
export { CallablePathsService } from "./modules/graph/modules/callable-depth/modules/callable-paths/callable-paths.service";
export { DEPRECATED_TAG } from "./modules/graph/modules/callable-depth/modules/callable-paths/modules/documentation/documentation.constants";
export { DocumentationModule } from "./modules/graph/modules/callable-depth/modules/callable-paths/modules/documentation/documentation.module";
export { DocumentationService } from "./modules/graph/modules/callable-depth/modules/callable-paths/modules/documentation/documentation.service";
export type { ReadDocumentationArguments } from "./modules/graph/modules/callable-depth/modules/callable-paths/modules/documentation/documentation.types";
export { CallableGraphService } from "./modules/graph/modules/callable-graph/callable-graph.service";
export type {
  AssembleCallableEdgesArguments,
  AssembledCallableGraph,
  BreadthMeasurement,
  BuildCallAddressStacksArguments,
  CallableBreadth,
  MeasureBreadthArguments,
} from "./modules/graph/modules/callable-graph/callable-graph.types";
export { ComponentTemplatesService } from "./modules/graph/modules/component-templates/component-templates.service";
export type {
  CollectComponentTemplateArguments,
  ComponentWalkFrame,
} from "./modules/graph/modules/component-templates/component-templates.types";
export { TagsModule } from "./modules/graph/modules/component-templates/modules/tags/tags.module";
export { TagsService } from "./modules/graph/modules/component-templates/modules/tags/tags.service";
export type {
  ClassifyTagArguments,
  TagClassification,
} from "./modules/graph/modules/component-templates/modules/tags/tags.types";
export {
  COMPUTED_MEMBER_CALL,
  DYNAMIC_CALL,
  EXTERNAL_CALL,
  NO_IMPLEMENTATION_CALL,
  NO_SYMBOL_CALL,
  TOO_MANY_IMPLEMENTATIONS_CALL,
} from "./modules/graph/modules/edges/edges.constants";
export { EdgesModule } from "./modules/graph/modules/edges/edges.module";
export { EdgesService } from "./modules/graph/modules/edges/edges.service";
export type {
  BuildEdgesArguments,
  CallEdge,
  CallSite,
  EdgeCollection,
  EdgeResolution,
  ResolvedCallSite,
  UnresolvedCall,
  UnresolvedReason,
} from "./modules/graph/modules/edges/edges.types";
export { CallSitesService } from "./modules/graph/modules/edges/modules/call-sites/call-sites.service";
export { SymbolResolutionService } from "./modules/graph/modules/edges/modules/symbol-resolution/symbol-resolution.service";
export { GraphDepthService } from "./modules/graph/modules/graph-depth/graph-depth.service";
export { ComponentChildrenService } from "./modules/graph/modules/react-graph/modules/component-children/component-children.service";
export { ComponentGraphService } from "./modules/graph/modules/react-graph/modules/component-graph/component-graph.service";
export type {
  ComponentChildrenPathSegment,
  ComponentChildrenSearchStack,
  ComponentExpansionState,
  ComponentGraphContext,
  ComponentMetricValue,
  ComponentNodeSummary,
  MeasureComponentRootArguments,
} from "./modules/graph/modules/react-graph/modules/component-graph/component-graph.types";
export {
  COMPONENT_METRIC_LIMITS,
  EMPTY_COMPONENT_NODES,
} from "./modules/graph/modules/react-graph/modules/component-measurement/component-measurement.constants";
export { ComponentMeasurementService } from "./modules/graph/modules/react-graph/modules/component-measurement/component-measurement.service";
export { ComponentTreeService } from "./modules/graph/modules/react-graph/modules/component-measurement/modules/component-tree/component-tree.service";
export { DomGraphService } from "./modules/graph/modules/react-graph/modules/dom-graph/dom-graph.service";
export type {
  DomExpansionState,
  DomGraphContext,
  DomMetricValue,
  DomNodeSummary,
  MeasureDomRootArguments,
} from "./modules/graph/modules/react-graph/modules/dom-graph/dom-graph.types";
export {
  DOM_METRIC_LIMITS,
  EMPTY_DOM_NODES,
} from "./modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.constants";
export { DomMeasurementService } from "./modules/graph/modules/react-graph/modules/dom-measurement/dom-measurement.service";
export { DomTreeService } from "./modules/graph/modules/react-graph/modules/dom-measurement/modules/dom-tree/dom-tree.service";
export { INITIAL_LOW_LINK } from "./modules/graph/modules/strongly-connected-components/strongly-connected-components.constants";
export { StronglyConnectedComponentsService } from "./modules/graph/modules/strongly-connected-components/strongly-connected-components.service";
export type {
  TarjanState,
  TraversalFrame,
} from "./modules/graph/modules/strongly-connected-components/strongly-connected-components.types";
export { CompilerHostService } from "./modules/program/compiler-host.service";
export { ProgramConfigurationError } from "./modules/program/program.constants";
export { ProgramModule } from "./modules/program/program.module";
export { ProgramService } from "./modules/program/program.service";
export type {
  BuildProgramsArguments,
  ProgramSet,
  ProjectProgram,
} from "./modules/program/program.types";
export { SIGNATURE_FORMAT_FLAGS } from "./modules/signatures/signatures.constants";
export { SignaturesModule } from "./modules/signatures/signatures.module";
export { SignaturesService } from "./modules/signatures/signatures.service";
export type { ReadSignatureArguments } from "./modules/signatures/signatures.types";
export { FileFilterService } from "./modules/workspace/file-filter.service";
export {
  EXCLUDED_SCAN_DIRECTORY_NAMES,
  TEST_DIRECTORY_SEGMENT,
  TEST_FILE_PATTERN,
} from "./modules/workspace/workspace.constants";
export { WorkspaceModule } from "./modules/workspace/workspace.module";
export { WorkspaceService } from "./modules/workspace/workspace.service";
export type {
  BuildExclusionsArguments,
  BuildProjectFileFilterArguments,
  DiscoverProjectsArguments,
  FileFilter,
  WorkspaceProject,
} from "./modules/workspace/workspace.types";
