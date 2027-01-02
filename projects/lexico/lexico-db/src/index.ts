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
  EMBEDDING_DIMENSIONS,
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
  partsOfSpeech as partOfSpeechEnumValues,
  prepositionCases,
  pronunciationVariants as pronunciationVariantValues,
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
  PartOfSpeech,
  PrepositionCase,
  PronunciationVariant,
  VerbConjugation,
} from "./modules/dictionary/dictionary.types";
export { Form } from "./modules/dictionary/modules/form/form.entities";
export { AdjectivalForm } from "./modules/dictionary/modules/form/modules/adjectival-form/adjectival-form.entities";
export { AdverbForm } from "./modules/dictionary/modules/form/modules/adverb-form/adverb-form.entities";
export { FiniteVerbForm } from "./modules/dictionary/modules/form/modules/finite-verb-form/finite-verb-form.entities";
export { GerundForm } from "./modules/dictionary/modules/form/modules/gerund-form/gerund-form.entities";
export { InfinitiveForm } from "./modules/dictionary/modules/form/modules/infinitive-form/infinitive-form.entities";
export { NominalForm } from "./modules/dictionary/modules/form/modules/nominal-form/nominal-form.entities";
export { ParticipleForm } from "./modules/dictionary/modules/form/modules/participle-form/participle-form.entities";
export { SupineForm } from "./modules/dictionary/modules/form/modules/supine-form/supine-form.entities";
export { AdjectiveInflection } from "./modules/dictionary/modules/inflection/adjective-inflection.entities";
export { AdverbInflection } from "./modules/dictionary/modules/inflection/adverb-inflection.entities";
export { Inflection } from "./modules/dictionary/modules/inflection/inflection.entities";
export { NounInflection } from "./modules/dictionary/modules/inflection/noun-inflection.entities";
export { PrepositionInflection } from "./modules/dictionary/modules/inflection/preposition-inflection.entities";
export { UninflectedInflection } from "./modules/dictionary/modules/inflection/uninflected-inflection.entities";
export { VerbInflection } from "./modules/dictionary/modules/inflection/verb-inflection.entities";
export { LexemeEmbedding } from "./modules/dictionary/modules/lexeme-embedding/lexeme-embedding.entities";
export { Lexeme } from "./modules/dictionary/modules/lexeme/lexeme.entities";
export { PrincipalPart } from "./modules/dictionary/modules/lexeme/principal-part.entities";
export { Pronunciation } from "./modules/dictionary/modules/lexeme/pronunciation.entities";
export { Translation } from "./modules/dictionary/modules/lexeme/translation.entities";
export { QueryEmbedding } from "./modules/dictionary/modules/query-embedding/query-embedding.entities";
export { WiktionaryPage } from "./modules/dictionary/modules/wiktionary-page/wiktionary-page.entities";
export { WordForm } from "./modules/dictionary/modules/word/word-form.entities";
export { WordLexeme } from "./modules/dictionary/modules/word/word-lexeme.entities";
export { Word } from "./modules/dictionary/modules/word/word.entities";
export {
  authorEra,
  authorEras,
  textCollection,
  textCollections,
} from "./modules/literature/literature.constants";
export type {
  AuthorEra,
  TextCollection,
} from "./modules/literature/literature.types";
export { Author } from "./modules/literature/modules/author/author.entities";
export { LibrarySource } from "./modules/literature/modules/library-source/library-source.entities";
export { LibraryText } from "./modules/literature/modules/library-text/library-text.entities";
export { Line } from "./modules/literature/modules/line/line.entities";
export { Text } from "./modules/literature/modules/text/text.entities";
export { Token } from "./modules/literature/modules/token/token.entities";
export { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
export { DataSource, In, Repository } from "typeorm";
