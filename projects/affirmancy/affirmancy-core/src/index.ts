// 📤 Exports

export {
  affirmationSchema,
  generatedAffirmationsSchema,
  validationResultSchema,
} from "./modules/prompt/prompt.constants";
export { PromptModule } from "./modules/prompt/prompt.module";
export { PromptService } from "./modules/prompt/prompt.service";
export type {
  GrammarDescription,
  PromptDocumentInput,
  PromptGenerateAffirmationsInput,
  PromptGrammar,
  PromptGrammarAxis,
  PromptGrammarValue,
  PromptMessage,
  PromptSourceAnalysisInput,
  PromptSourcesInput,
  PromptSubject,
  PromptTemplate,
  PromptValidateGrammarInput,
  PromptValidateSubjectInput,
} from "./modules/prompt/prompt.types";
export { describeGrammar } from "./modules/prompt/prompt.utilities";
export {
  affirmancyEnvironmentSchema,
  SEARXNG_DEFAULT_HOST,
  searxngEnvironmentSchema,
} from "./modules/research/research.constants";
export {
  NoSourcesError,
  RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE,
  RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE,
} from "./modules/research/research.constants";
export { ResearchModule } from "./modules/research/research.module";
export { ResearchService } from "./modules/research/research.service";
export type { ResearchSource } from "./modules/research/research.types";
export {
  SEARXNG_RESULT_COUNT,
  SEARXNG_START_COMMAND,
  SearxngUnreachableError,
} from "./modules/searxng/searxng.constants";
export { SearxngModule } from "./modules/searxng/searxng.module";
export { SearxngService } from "./modules/searxng/searxng.service";
export type { SearxngResult } from "./modules/searxng/searxng.types";
export { SourceDownloadModule } from "./modules/source-download/source-download.module";
export { SourceDownloadService } from "./modules/source-download/source-download.service";
export { SOURCE_EXTRACTOR } from "./modules/source-extraction/source-extraction.constants";
export { SourceExtractionModule } from "./modules/source-extraction/source-extraction.module";
export { SourceExtractionService } from "./modules/source-extraction/source-extraction.service";
export type {
  ExtractedSource,
  SourceExtractor,
  SourcePage,
} from "./modules/source-extraction/source-extraction.types";
