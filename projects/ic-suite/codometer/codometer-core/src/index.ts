// 📤 Exports

export {
  MissingChangesError,
  MissingComparedProjectError,
  NothingComparedError,
} from "./modules/changes/changes.constants";
export { ChangesModule } from "./modules/changes/changes.module";
export { ChangesService } from "./modules/changes/changes.service";
export type {
  BranchReport,
  ReportChangesArguments,
} from "./modules/changes/changes.types";
export { ComparisonModule } from "./modules/changes/modules/comparison/comparison.module";
export { ComparisonService } from "./modules/changes/modules/comparison/comparison.service";
export { CommentsModule } from "./modules/comments/comments.module";
export { CommentsService } from "./modules/comments/comments.service";
export type {
  CommentBlock,
  CommentBudget,
  CommentCounter,
  CommentMeasurement,
  CommentToken,
} from "./modules/comments/comments.types";
export { LanguageCommentsService } from "./modules/comments/language-comments.service";
export { BlockCommentsService } from "./modules/comments/modules/block-comments/block-comments.service";
export { CssCommentsService } from "./modules/comments/modules/css-comments/css-comments.service";
export { HashCommentsService } from "./modules/comments/modules/hash-comments/hash-comments.service";
export { HclCommentsService } from "./modules/comments/modules/hcl-comments/hcl-comments.service";
export { SqlCommentsService } from "./modules/comments/modules/sql-comments/sql-comments.service";
export { TypescriptCommentsService } from "./modules/comments/modules/typescript-comments/typescript-comments.service";
export { YamlCommentsService } from "./modules/comments/modules/yaml-comments/yaml-comments.service";
export { DiscoveryModule } from "./modules/discovery/discovery.module";
export { DiscoveryService } from "./modules/discovery/discovery.service";
export type {
  DiscoverFilesArguments,
  DiscoveryResult,
  WalkDirectoryArguments,
  WalkSubdirectoryArguments,
} from "./modules/discovery/discovery.types";
export { LanguagesModule } from "./modules/languages/languages.module";
export { LanguagesService } from "./modules/languages/languages.service";
export type {
  AnalyzeLanguagesArguments,
  DiscoveredLanguageFiles,
  LanguageResults,
} from "./modules/languages/languages.types";
export { CssModule } from "./modules/languages/modules/css/css.module";
export { CssService } from "./modules/languages/modules/css/css.service";
export type {
  CssInput,
  CssResult,
} from "./modules/languages/modules/css/css.types";
export { JsonModule } from "./modules/languages/modules/json/json.module";
export { JsonService } from "./modules/languages/modules/json/json.service";
export type {
  JsoncState,
  JsonInput,
  JsonResult,
} from "./modules/languages/modules/json/json.types";
export { JupyterModule } from "./modules/languages/modules/jupyter/jupyter.module";
export { JupyterService } from "./modules/languages/modules/jupyter/jupyter.service";
export type {
  AnalyzeJupyterArguments,
  JupyterResult,
  NotebookParts,
} from "./modules/languages/modules/jupyter/jupyter.types";
export { MarkdownModule } from "./modules/languages/modules/markdown/markdown.module";
export { MarkdownService } from "./modules/languages/modules/markdown/markdown.service";
export type {
  MarkdownInput,
  MarkdownResult,
} from "./modules/languages/modules/markdown/markdown.types";
export { HclModule } from "./modules/languages/modules/pattern-languages/modules/hcl/hcl.module";
export { HclService } from "./modules/languages/modules/pattern-languages/modules/hcl/hcl.service";
export type {
  HclInput,
  HclResult,
} from "./modules/languages/modules/pattern-languages/modules/hcl/hcl.types";
export { ShellModule } from "./modules/languages/modules/pattern-languages/modules/shell/shell.module";
export { ShellService } from "./modules/languages/modules/pattern-languages/modules/shell/shell.service";
export type {
  ShellInput,
  ShellResult,
} from "./modules/languages/modules/pattern-languages/modules/shell/shell.types";
export { SqlModule } from "./modules/languages/modules/pattern-languages/modules/sql/sql.module";
export { SqlService } from "./modules/languages/modules/pattern-languages/modules/sql/sql.service";
export type {
  SqlInput,
  SqlResult,
} from "./modules/languages/modules/pattern-languages/modules/sql/sql.types";
export { TomlModule } from "./modules/languages/modules/pattern-languages/modules/toml/toml.module";
export { TomlService } from "./modules/languages/modules/pattern-languages/modules/toml/toml.service";
export type {
  TomlInput,
  TomlResult,
} from "./modules/languages/modules/pattern-languages/modules/toml/toml.types";
export { PythonModule } from "./modules/languages/modules/python/python.module";
export { PythonService } from "./modules/languages/modules/python/python.service";
export type {
  AnalyzePythonArguments,
  AnalyzePythonContentsArguments,
  PythonResult,
} from "./modules/languages/modules/python/python.types";
export { TypescriptModule } from "./modules/languages/modules/typescript/typescript.module";
export { TypescriptService } from "./modules/languages/modules/typescript/typescript.service";
export type {
  AnalyzeTypescriptFileArguments,
  TypescriptInput,
  TypescriptResult,
  TypescriptSymbolCounter,
  TypescriptWalkContext,
} from "./modules/languages/modules/typescript/typescript.types";
export { YamlModule } from "./modules/languages/modules/yaml/yaml.module";
export { YamlService } from "./modules/languages/modules/yaml/yaml.service";
export type {
  YamlInput,
  YamlResult,
} from "./modules/languages/modules/yaml/yaml.types";
export { MeasureModule } from "./modules/measure/measure.module";
export { MeasureService } from "./modules/measure/measure.service";
export type {
  InputMeasurement,
  MeasureArguments,
  MeasurementResult,
} from "./modules/measure/measure.types";
export { CustomizationModule } from "./modules/measure/modules/customization/customization.module";
export { CustomizationService } from "./modules/measure/modules/customization/customization.service";
export type { CustomizationInput } from "./modules/measure/modules/customization/customization.types";
export { TreeModule } from "./modules/measure/modules/customization/modules/tree/tree.module";
export { TreeService } from "./modules/measure/modules/customization/modules/tree/tree.service";
export type {
  MeasureTreeArguments,
  TreeBreach,
} from "./modules/measure/modules/customization/modules/tree/tree.types";
export { InputOutsideRepositoryError } from "./modules/measure/modules/inputs/inputs.constants";
export { InputsModule } from "./modules/measure/modules/inputs/inputs.module";
export { InputsService } from "./modules/measure/modules/inputs/inputs.service";
export type {
  InputEntryKind,
  MatchInputFilesArguments,
  WalkInputArguments,
} from "./modules/measure/modules/inputs/inputs.types";
export {
  EmptyTargetError,
  UnboundMetricError,
} from "./modules/measure/modules/limits/limits.constants";
export { LimitsModule } from "./modules/measure/modules/limits/limits.module";
export { LimitsService } from "./modules/measure/modules/limits/limits.service";
export type {
  EvaluatedLimit,
  TargetMetricIndex,
} from "./modules/measure/modules/limits/limits.types";
export { MetricIndexService } from "./modules/measure/modules/limits/metric-index.service";
export { UnreadableTargetFileError } from "./modules/measure/modules/size/size.constants";
export { SizeModule } from "./modules/measure/modules/size/size.module";
export { SizeService } from "./modules/measure/modules/size/size.service";
export type {
  AnalyzeSizeArguments,
  SizeResult,
} from "./modules/measure/modules/size/size.types";
export { ConfigurationListingModule } from "./modules/run/modules/configuration-listing/configuration-listing.module";
export { ConfigurationListingService } from "./modules/run/modules/configuration-listing/configuration-listing.service";
export type {
  ConfiguredTree,
  DescribeConfigurationsArguments,
  DiscoveredConfigurationFiles,
  WalkExclusions,
} from "./modules/run/modules/configuration-listing/configuration-listing.types";
export { DestinationsModule } from "./modules/run/modules/destinations/destinations.module";
export { DestinationsService } from "./modules/run/modules/destinations/destinations.service";
export type {
  ListOutputPathsArguments,
  ResolveDestinationsArguments,
  ResolveDestinationsResult,
} from "./modules/run/modules/destinations/destinations.types";
export { ReportModule } from "./modules/run/modules/report/report.module";
export { ReportService } from "./modules/run/modules/report/report.service";
export {
  CONFIGURATION_FORMATS,
  DEFAULT_CONFIGURATION_FORMAT,
  UnsupportedConfigurationFormatError,
} from "./modules/run/run.constants";
export { RunModule } from "./modules/run/run.module";
export { RunService } from "./modules/run/run.service";
export type {
  CompareRunOptions,
  ConfigurationRun,
  ConfigurationRunOptions,
  MeasuredDirectory,
  MeasureFindings,
  MeasurementRun,
  MeasurementStart,
  ReportFindingsArguments,
  RunPlan,
  RunRejection,
} from "./modules/run/run.types";
export {
  NoSharedCommitError,
  NotARepositoryError,
  UnknownRevisionError,
} from "@codebase/processes";
