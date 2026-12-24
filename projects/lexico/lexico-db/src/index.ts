// 📤 Exports
export { LEXICO_DATABASE_MIGRATIONS } from "./modules/database/data-source.constants";
export {
  DatabaseModule,
  DatabaseModule as LexicoDatabaseModule,
} from "./modules/database/database.module";
export {
  DatabaseService,
  DatabaseService as LexicoDatabaseService,
} from "./modules/database/database.service";
export {
  adjectiveDeclensionValues,
  adjectiveDegreeValues,
  adverbDegrees as adverbDegreeValues,
  adverbTypes as adverbFunctionTypeValues,
  formCaseValues,
  formDegreeValues,
  formGenderValues,
  formGerundCaseValues,
  formMoodValues,
  formNonFiniteTenseValues,
  formNumberValues,
  formPersonValues,
  formSupineCaseValues,
  formTenseValues,
  formVoiceValues,
  inflectionDeclensionValues,
  nounDeclensionValues,
  nounGenders,
  prepositionCases,
  verbConjugationValues,
} from "./modules/dictionary/dictionary.constants";
export type {
  AdjectiveDeclension,
  AdjectiveDegree,
  AdverbDegree,
  AdverbType as AdverbFunctionType,
  FormCase,
  FormDegree,
  FormGender,
  FormGerundCase,
  FormMood,
  FormNonFiniteTense,
  FormNumber,
  FormPerson,
  FormSupineCase,
  FormTense,
  FormVoice,
  NounDeclension,
  NounGender,
  PrepositionCase,
  VerbConjugation,
} from "./modules/dictionary/dictionary.types";
export { EMBEDDING_DIMENSIONS } from "./modules/dictionary/modules/embedding/embedding.constants";
export {
  LexemeEmbedding,
  QueryEmbedding,
} from "./modules/dictionary/modules/embedding/embedding.entities";
export {
  AdjectivalForm,
  AdverbForm,
  FiniteVerbForm,
  Form,
  GerundForm,
  InfinitiveForm,
  NominalForm,
  ParticipleForm,
  SupineForm,
} from "./modules/dictionary/modules/form/form.entities";
export { AdjectiveInflection } from "./modules/dictionary/modules/inflection/adjective-inflection.entities";
export { AdverbInflection } from "./modules/dictionary/modules/inflection/adverb-inflection.entities";
export { Inflection } from "./modules/dictionary/modules/inflection/inflection.entities";
export { NounInflection } from "./modules/dictionary/modules/inflection/noun-inflection.entities";
export { PrepositionInflection } from "./modules/dictionary/modules/inflection/preposition-inflection.entities";
export { UninflectedInflection } from "./modules/dictionary/modules/inflection/uninflected.entities";
export { VerbInflection } from "./modules/dictionary/modules/inflection/verb-inflection.entities";
export { Lexeme } from "./modules/dictionary/modules/lexeme/lexeme.entities";
export { refreshLexemeFrequencies } from "./modules/dictionary/modules/lexeme/lexeme.utilities";
export type { PartOfSpeech } from "./modules/dictionary/modules/lexeme/part-of-speech.entities";
export { partsOfSpeech as partOfSpeechEnumValues } from "./modules/dictionary/modules/lexeme/part-of-speech.entities";
export { PrincipalPart } from "./modules/dictionary/modules/lexeme/principal-part.entities";
export {
  Pronunciation,
  pronunciationVariants as pronunciationVariantValues,
} from "./modules/dictionary/modules/lexeme/pronunciation.entities";
export type { PronunciationVariant } from "./modules/dictionary/modules/lexeme/pronunciation.entities";
export { Translation } from "./modules/dictionary/modules/lexeme/translation.entities";
export { WordForm } from "./modules/dictionary/modules/word/word-form.entities";
export { WordLexeme } from "./modules/dictionary/modules/word/word-lexeme.entities";
export { Word } from "./modules/dictionary/modules/word/word.entities";
export {
  LibrarySource,
  LibraryText,
  WiktionaryPage,
} from "./modules/ingestion/ingestion.entities";
export {
  Author,
  type AuthorEra,
  authorEra,
  authorEras,
  Line,
  Text,
  type TextCollection,
  textCollection,
  textCollections,
  Token,
} from "./modules/literature/literature.entities";
export { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
export { DataSource, In, Repository } from "typeorm";
