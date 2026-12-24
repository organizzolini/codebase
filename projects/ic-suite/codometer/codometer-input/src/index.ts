// 📤 Exports

export { codometerConfigurationSchema } from "./modules/configuration/configuration-schema.constants";
export {
  DEFAULT_CODEBASE_INPUT,
  DEFAULT_CUSTOM_STATISTIC_COLORS,
  DEFAULT_CUSTOM_STATISTIC_GROUP,
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_INPUT_COMPRESSION,
  DEFAULT_INPUT_DIRECTORY,
  DEFAULT_INPUT_NAME,
  DEFAULT_LIMIT_SEVERITY,
  DEFAULT_PYTHON_COMMAND,
  MISSING_FORMAT_MESSAGE,
  REPOSITORY_ROOT_MARKERS,
} from "./modules/configuration/configuration.constants";
export { ConfigurationModule } from "./modules/configuration/configuration.module";
export { ConfigurationService } from "./modules/configuration/configuration.service";
export type {
  LoadConfigurationArguments,
  MeasureCommandOptions,
  MeasureFormat,
  ModeSelection,
  RunMode,
} from "./modules/configuration/configuration.types";
export type {
  LoadedConfiguration,
  ResolvedCodometerChanges,
  ResolvedCodometerChangeType,
  ResolvedCodometerCommentSelector,
  ResolvedCodometerConfiguration,
  ResolvedCodometerCustomStatistic,
  ResolvedCodometerInput,
  ResolvedCodometerJsonOutput,
  ResolvedCodometerLimit,
  ResolvedCodometerMarkdownOutput,
  ResolvedCodometerOutput,
  ResolvedCodometerPythonConfiguration,
  ResolvedCodometerTreeSelector,
} from "./modules/configuration/modules/configuration-resolver/resolved.types";
