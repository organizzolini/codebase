// 📤 Exports

export {
  COINAGERIE_EMOJI,
  COINAGERIE_END_ANCHOR,
  COINAGERIE_HEADING,
  COINAGERIE_START_ANCHOR,
  ConfigurationFileNotFoundError,
  InvalidConfigurationError,
  MalformedGlossaryError,
} from "./modules/coinagerie-interface/coinagerie-interface.constants";

export { CoinagerieInterfaceModule } from "./modules/coinagerie-interface/coinagerie-interface.module";

export { CoinagerieInterfaceService } from "./modules/coinagerie-interface/coinagerie-interface.service";
export type {
  Glossary,
  GlossaryDifference,
  GlossaryFormat,
  MalformedGlossaryLocation,
  VocabularyReport,
} from "./modules/coinagerie-interface/coinagerie-interface.types";
