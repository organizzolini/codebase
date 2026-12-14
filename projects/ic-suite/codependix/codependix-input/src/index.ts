export type {
  ResolvedCodependixBoundariesConfiguration,
  ResolvedCodependixFileImportsBoundariesConfiguration,
} from "./modules/configuration/configuration-boundaries.types";
// 📤 Exports
export {
  CHECK_SEPARATOR,
  codependixConfigurationSchema,
  codependixProjectConfigurationSchema,
  DEFAULT_EXPORT_TARGET,
  DEFAULT_INCLUDE_GLOBS,
  DEFAULT_MARKDOWN_PATH,
  RUN_MODE_CHOICES,
  RUN_MODE_SUBJECT,
} from "./modules/configuration/configuration.constants";
export { ConfigurationModule } from "./modules/configuration/configuration.module";
export { ConfigurationService } from "./modules/configuration/configuration.service";
export type {
  CodependixSelectionArguments,
  LoadConfigurationArguments,
  LoadProjectConfigurationArguments,
  ProjectSelectionArguments,
  ResolvedCodependixConfiguration,
  ResolvedCodependixGraphOutput,
  ResolvedCodependixJsonOutput,
  ResolvedCodependixMarkdownOutput,
  ResolvedCodependixSelection,
  ResolveForProjectArguments,
} from "./modules/configuration/configuration.types";
export {
  InputError,
  missingInputError,
  promptCancelledError,
} from "./modules/input/input.constants";
export type { ApplyOverridesArguments } from "./modules/override-resolution/override-resolution.types";
