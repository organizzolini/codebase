// 📤 Exports

export {
  CODOMETER_COMMENT_LANGUAGES,
  CODOMETER_SEVERITIES,
  CODOMETER_STATISTIC_GROUPS,
  CODOMETER_SYMBOL_KINDS,
  CODOMETER_SYMBOL_MODIFIERS,
  ConfigurationFileNotFoundError,
  InvalidConfigurationError,
  InvalidLimitValueError,
  UnknownConfigurationFileTypeError,
} from "./modules/codometer-interface/codometer-interface.constants";

export { CodometerInterfaceModule } from "./modules/codometer-interface/codometer-interface.module";

export { CodometerInterfaceService } from "./modules/codometer-interface/codometer-interface.service";
export type {
  CodeStatisticsResult,
  CodometerCommentLanguage,
  CodometerReport,
  CodometerSeverity,
  CodometerStatisticGroup,
  CodometerSymbolKind,
  CodometerSymbolModifier,
  CssStatistics,
  CustomStatisticResult,
  CustomStatisticResultInstance,
  HclStatistics,
  JavascriptStatistics,
  JsonStatistics,
  JupyterStatistics,
  MarkdownStatistics,
  MetricUnit,
  PythonStatistics,
  ReportFailure,
  ReportFailureKind,
  ReportLimit,
  ReportMetric,
  ReportTarget,
  ShellStatistics,
  SqlStatistics,
  TomlStatistics,
  TypescriptStatistics,
  YamlStatistics,
} from "./modules/codometer-interface/codometer-interface.types";
