// 📤 Exports

export {
  CODOMETER_COMMENT_LANGUAGES,
  CODOMETER_SEVERITIES,
  CODOMETER_STATISTIC_GROUPS,
  CODOMETER_SYMBOL_KINDS,
  CODOMETER_SYMBOL_MODIFIERS,
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  InvalidConfigurationError,
  InvalidLimitValueError,
  REPORT_FAILURE_KINDS,
  UnknownConfigurationFileTypeError,
} from "./modules/codometer-interface/codometer-interface.constants";
export { CodometerInterfaceModule } from "./modules/codometer-interface/codometer-interface.module";
export { CodometerInterfaceService } from "./modules/codometer-interface/codometer-interface.service";

export type {
  ChangedItem,
  CodeStatisticsResult,
  CodometerChangeKind,
  CodometerCommentLanguage,
  CodometerReport,
  CodometerSeverity,
  CodometerStatisticGroup,
  CodometerSymbolKind,
  CodometerSymbolModifier,
  CustomStatisticResult,
  CustomStatisticResultInstance,
  MetricUnit,
  ReportFailure,
  ReportLimit,
  ReportMetric,
  ReportTarget,
} from "./modules/codometer-interface/codometer-interface.types";

export {
  CHECK_LIMITS,
  CHECK_NAMES,
  CHECK_REPORTS,
  CHECK_SEPARATOR,
  CHECK_WEIGH,
  CODOMETER_ANALYSES,
  CODOMETER_CHANGE_KINDS,
  CODOMETER_COMPRESSIONS,
  CODOMETER_FORMATS,
  DEFAULT_JSON_INDENTATION,
  DEFAULT_MARKDOWN_END_MARKER,
  DEFAULT_MARKDOWN_START_MARKER,
  FORMAT_MARKDOWN,
  FORMAT_NAMES,
} from "./modules/codometer-interface/configuration.constants";
export type {
  CodometerAnalysis,
  CodometerChanges,
  CodometerChangeType,
  CodometerCommentSelector,
  CodometerCompression,
  CodometerConfiguration,
  CodometerCustomStatistic,
  CodometerDocumentationUnit,
  CodometerFormat,
  CodometerInput,
  CodometerJsonOutput,
  CodometerLimit,
  CodometerMarkdownOutput,
  CodometerOutput,
  CodometerSymbolMatcher,
  CodometerTreeSelector,
  MarkdownAnchorHelpers,
  WriteMarkdownOutput,
} from "./modules/codometer-interface/configuration.types";
