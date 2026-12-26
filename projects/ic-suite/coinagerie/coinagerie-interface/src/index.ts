// 📤 Exports

export {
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

export type {
  CoinagerieComparison,
  CoinagerieConfiguration,
  CoinagerieJsonOutput,
  CoinagerieMarkdownOutput,
  CoinagerieMeasurement,
  CoinagerieOutput,
  ConfigurationOverrides,
  CreatedWord,
  DeletedWord,
  ExcludedWord,
  ExcludedWords,
  FoldWord,
  Glossary,
  GlossaryDifference,
  ListedGlossary,
  MalformedGlossaryLocation,
  MeasuredProject,
  MovedWord,
  RedefinedWord,
  WordListing,
} from "./modules/coinagerie-interface/coinagerie-interface.types";
