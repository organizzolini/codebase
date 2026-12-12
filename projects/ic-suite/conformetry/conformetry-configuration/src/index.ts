// 📤 Exports
export {
  ConfigurationPathRequiredError,
  UnknownConfigurationFileTypeError,
} from "./modules/configuration/configuration.constants";
export { ConfigurationModule } from "./modules/configuration/configuration.module";
export { ConfigurationService } from "./modules/configuration/configuration.service";
export type {
  ConformetryConfiguration,
  ConformetryGeneratorDefinition,
  ConformetryGeneratorInputDefinition,
  JsonSchemaDefinition,
} from "./modules/configuration/configuration.types";
export { describeInputs } from "./modules/configuration/configuration.utilities";
export {
  ALL_TEMPLATES_SELECTION,
  InputError,
  missingDirectoryError,
  missingInputError,
} from "./modules/input/input.constants";
export type {
  ResolveGeneratorInputsArguments,
  TemplateChoice,
} from "./modules/input/input.types";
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
} from "./modules/instance-discovery/instance-discovery.types";
export type { ConformetryInstanceGroup } from "./modules/instance-group/instance-group.types";
export { MissingSubstitutionError } from "./modules/rendering/rendering.constants";
export { RenderingModule } from "./modules/rendering/rendering.module";
export { RenderingService } from "./modules/rendering/rendering.service";
export type { Substitutions } from "./modules/rendering/rendering.types";
export type { TemplateDefinition } from "./modules/template-discovery/template-discovery.types";
export type {
  GeneratorHook,
  GeneratorHookContext,
  GeneratorHooks,
} from "@conformetry/core";
