// 📤 Exports
export {
  ConfigurationPathRequiredError,
  DEFAULT_ERROR_WEIGHT,
  InputError,
  MissingTemplateError,
  PERFECT_SCORE,
  UnknownConfigurationFileTypeError,
} from "./modules/conformetry-interface/conformetry-interface.constants";

export { ConformetryInterfaceModule } from "./modules/conformetry-interface/conformetry-interface.module";
export { ConformetryInterfaceService } from "./modules/conformetry-interface/conformetry-interface.service";
export type {
  ConformetryConfiguration,
  ConformetryDifference,
  ConformetryDifferenceLanguage,
  ConformetryDifferenceType,
  ConformetryGeneratorDefinition,
  ConformetryGeneratorInputDefinition,
  ConformetryInstanceGroup,
  ConformetryLanguageValidator,
  DirectoryEntry,
  DocumentValidationResult,
  FileSystemAdapter,
  GeneratorDefinition,
  GeneratorHook,
  GeneratorHookContext,
  GeneratorHooks,
  InstanceScore,
  InventoriedInstance,
  InventoriedPairing,
  InventoriedTemplate,
  LanguageValidatorDescriptor,
  LanguageValidatorResult,
  PreparedValidationDocument,
  PreparedValidationPayload,
  RunTotal,
  ScoredFileResult,
  ValidationFileResult,
} from "./modules/conformetry-interface/conformetry-interface.types";
