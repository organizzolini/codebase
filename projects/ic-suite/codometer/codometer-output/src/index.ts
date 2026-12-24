// 📤 Exports

export { ComparisonModule } from "./modules/comparison/comparison.module";
export { ComparisonService } from "./modules/comparison/comparison.service";
export type {
  CompareArguments,
  MetricCollection,
  MetricRow,
  MetricSeverity,
  ProjectFailure,
} from "./modules/comparison/comparison.types";
export { DeliveryModule } from "./modules/delivery/delivery.module";
export { DeliveryService } from "./modules/delivery/delivery.service";
export type {
  DeliverArguments,
  DeliveredMeasurement,
  DeliveryMode,
  MeasuredInput,
  RunDestinations,
} from "./modules/delivery/delivery.types";
export { JsonModule } from "./modules/delivery/modules/json/json.module";
export { JsonService } from "./modules/delivery/modules/json/json.service";
export type {
  RenderReportArguments,
  ResolvedJsonDestination,
  SyncJsonArguments,
} from "./modules/delivery/modules/json/json.types";
export { MissingMarkdownPathError } from "./modules/delivery/modules/markdown/markdown.constants";
export { MarkdownModule } from "./modules/delivery/modules/markdown/markdown.module";
export { MarkdownService } from "./modules/delivery/modules/markdown/markdown.service";
export type {
  MeasurementScope,
  ResolvedMarkdownDestination,
  TargetSize,
} from "./modules/delivery/modules/markdown/markdown.types";
export { DocumentsModule } from "./modules/documents/documents.module";
export { DocumentsService } from "./modules/documents/documents.service";
export type {
  DocumentDestination,
  DocumentMarkers,
  EmitArguments,
} from "./modules/documents/documents.types";
export {
  ABSENT_LABEL,
  CONFIGURATION_HEADING,
  LIMIT_TABLE_COLUMNS,
  SIZE_METRIC_SUFFIX,
} from "./modules/render-configuration/render-configuration.constants";
export { RenderConfigurationModule } from "./modules/render-configuration/render-configuration.module";
export { RenderConfigurationService } from "./modules/render-configuration/render-configuration.service";
export type {
  ConfiguredDirectory,
  ConfiguredLimitRow,
  ListedConfiguration,
  RenderConfigurationArguments,
} from "./modules/render-configuration/render-configuration.types";
export { RenderFormatModule } from "./modules/render-format/render-format.module";
export { RenderFormatService } from "./modules/render-format/render-format.service";
export {
  CODOMETER_MARKERS,
  HEADING,
  TABLE_HEADER,
} from "./modules/render/render.constants";
export { RenderModule } from "./modules/render/render.module";
export { RenderService } from "./modules/render/render.service";
export type {
  RenderChangesArguments,
  RenderSectionArguments,
} from "./modules/render/render.types";
export {
  codometerReportSchema,
  REPORT_GLOBS,
} from "./modules/reports/reports.constants";
export { ReportsModule } from "./modules/reports/reports.module";
export { ReportsService } from "./modules/reports/reports.service";
export type {
  FindReportsArguments,
  ReportLocation,
} from "./modules/reports/reports.types";
