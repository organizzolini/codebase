// 📤 Exports
export {
  callidescopeConfigurationSchema,
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_MAXIMUM_DEPTH,
  DEFAULT_OUTPUT_FORMAT,
  DEFAULT_PREVIEW_COUNT,
  DEFAULT_RUN_HEADING,
} from "./modules/configuration/configuration.constants";
export { ConfigurationModule } from "./modules/configuration/configuration.module";
export { ConfigurationService } from "./modules/configuration/configuration.service";
export type {
  CallidescopeLimitOverrides,
  LoadConfigurationArguments,
  LoadedCallidescopeConfiguration,
  LoadedProjectConfiguration,
  LoadProjectConfigurationsArguments,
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
  RunMode,
} from "./modules/configuration/configuration.types";
export type { CallidescopeFormatOptions } from "./modules/configuration/modules/input/input.types";
export { flagResolutionError } from "./modules/configuration/modules/run-plan/modules/flag-resolution/flag-resolution.constants";
export type {
  AddressCommandOptions,
  CallidescopeCommandOptions,
  PreparedLookup,
  PreparedRun,
  RunPreparation,
} from "./modules/configuration/modules/run-plan/run-plan.types";
