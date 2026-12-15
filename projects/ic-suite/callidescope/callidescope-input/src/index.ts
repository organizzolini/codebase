// 📤 Exports
export {
  callidescopeConfigurationSchema,
  DEFAULT_ENTRY_POINT_DECORATORS,
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_JSON_INDENTATION,
  DEFAULT_MARKDOWN_END_MARKER,
  DEFAULT_MARKDOWN_START_MARKER,
  DEFAULT_MAXIMUM_DEPTH,
  DEFAULT_OUTPUT_FORMAT,
  DEFAULT_PREVIEW_COUNT,
  DEFAULT_PROJECT_README_HEADING,
  DEFAULT_RUN_HEADING,
  SUPPORTED_CONFIGURATION_EXTENSIONS,
} from "./modules/configuration/configuration.constants";
export { ConfigurationModule } from "./modules/configuration/configuration.module";
export { ConfigurationService } from "./modules/configuration/configuration.service";
export type {
  CallidescopeLimitOverrides,
  LoadConfigurationArguments,
  LoadedCallidescopeConfiguration,
  LoadedProjectConfiguration,
  LoadProjectConfigurationsArguments,
  ProjectFieldPermission,
  ProjectLimits,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
  ResolvedCallidescopeEntryPoints,
  ResolvedCallidescopeJsonOutputConfiguration,
  ResolvedCallidescopeLimits,
  ResolvedCallidescopeMarkdownOutputConfiguration,
  ResolvedCallidescopeReactLimits,
  ResolvedCallidescopeWriteConfiguration,
  ResolveProjectLimitsArguments,
} from "./modules/configuration/configuration.types";
export { flagResolutionError } from "./modules/flag-resolution/flag-resolution.constants";
export type {
  CallidescopeRunFlags,
  ResolvedRunFlags,
} from "./modules/flag-resolution/flag-resolution.types";
export {
  InputError,
  missingInputError,
  promptCancelledError,
} from "./modules/input/input.constants";
export type { CallidescopeFormatOptions } from "./modules/input/input.types";
export {
  CHECK_SEPARATOR,
  DESTINATION_FLAG_NAMES,
} from "./modules/run-plan/run-plan.constants";
export type {
  AddressCommandOptions,
  CallidescopeCommandOptions,
  PreparedLookup,
  PreparedRun,
  RunMode,
  RunPreparation,
} from "./modules/run-plan/run-plan.types";
