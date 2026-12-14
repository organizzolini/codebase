// 📤 Exports

export {
  COINAGERIE_EMOJI,
  COINAGERIE_END_ANCHOR,
  COINAGERIE_HEADING,
  COINAGERIE_START_ANCHOR,
  ConfigurationFileNotFoundError,
  ConfigurationPathRequiredError,
  CSS_KEYWORDS as cssKeywords,
  HCL_KEYWORDS as hclKeywords,
  InvalidConfigurationError,
  JSON_KEYWORDS as jsonKeywords,
  MalformedGlossaryError,
  PYTHON_KEYWORDS as pythonKeywords,
  SHELL_KEYWORDS as shellKeywords,
  SQL_KEYWORDS as sqlKeywords,
  TOML_KEYWORDS as tomlKeywords,
  TYPESCRIPT_KEYWORDS as typescriptKeywords,
  YAML_KEYWORDS as yamlKeywords,
} from "./modules/coinagerie-interface/coinagerie-interface.constants";

export { CoinagerieInterfaceModule } from "./modules/coinagerie-interface/coinagerie-interface.module";

export { CoinagerieInterfaceService } from "./modules/coinagerie-interface/coinagerie-interface.service";
export type {
  CoinagerieConfiguration,
  CoinagerieExclusions,
  CoinagerieJsonOutput,
  CoinagerieMarkdownOutput,
  CoinagerieOutput,
  ConfigurationOverrides,
  ExcludedWord,
  ExcludedWords,
  FoldWord,
  Glossary,
  GlossaryDifference,
  GlossaryFormat,
  MalformedGlossaryLocation,
  ResolvedCoinagerieJsonOutput,
  ResolvedCoinagerieMarkdownOutput,
  ResolvedCoinagerieOutput,
  VocabularyReport,
} from "./modules/coinagerie-interface/coinagerie-interface.types";
