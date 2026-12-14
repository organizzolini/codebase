// 📤 Exports
export {
  ALL_TEMPLATES_SELECTION,
  ConfigurationPathRequiredError,
  InputError,
  missingDirectoryError,
  missingInputError,
  UnknownConfigurationFileTypeError,
} from "./modules/configuration/configuration.constants";
export { ConfigurationModule } from "./modules/configuration/configuration.module";
export { ConfigurationService } from "./modules/configuration/configuration.service";
export type {
  ConformetryConfiguration,
  ConformetryGeneratorDefinition,
  ConformetryGeneratorInputDefinition,
  ConformetryInstanceGroup,
  JsonSchemaDefinition,
  ResolveGeneratorInputsArguments,
  TemplateDefinition,
} from "./modules/configuration/configuration.types";
export type { TemplateChoice } from "./modules/configuration/modules/input-prompting/input-prompting.types";
export type {
  FindInstancesArguments,
  Instance,
  InstanceFile,
  MatchedInstance,
  PreparedInstanceDocuments,
  PrepareDocumentsArguments,
  ResolvedInstances,
  ResolveInventoryArguments,
  TemplateMatch,
  UnmatchedInstance,
  UnmatchedReason,
} from "./modules/configuration/modules/instance-discovery/instance-discovery.types";
export { MissingSubstitutionError } from "./modules/rendering/rendering.constants";
export { RenderingModule } from "./modules/rendering/rendering.module";
export { RenderingService } from "./modules/rendering/rendering.service";
export type { Substitutions } from "./modules/rendering/rendering.types";
export type {
  GeneratorHook,
  GeneratorHookContext,
  GeneratorHooks,
} from "@conformetry/core";
