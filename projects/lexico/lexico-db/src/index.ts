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
} from "./modules/dictionary/modules/forms/forms.entities";
export { AdjectiveInflection } from "./modules/dictionary/modules/inflections/adjective-inflection.entities";
export { AdverbInflection } from "./modules/dictionary/modules/inflections/adverb-inflection.entities";
export { Inflection } from "./modules/dictionary/modules/inflections/inflection.entities";
export { NounInflection } from "./modules/dictionary/modules/inflections/noun-inflection.entities";
export { PrepositionInflection } from "./modules/dictionary/modules/inflections/preposition-inflection.entities";
export { UninflectedInflection } from "./modules/dictionary/modules/inflections/uninflected.entities";
export { VerbInflection } from "./modules/dictionary/modules/inflections/verb-inflection.entities";
export { Lexeme } from "./modules/dictionary/modules/lexemes/lexeme.entities";
export type { PartOfSpeech } from "./modules/dictionary/modules/lexemes/part-of-speech.entities";
export { partsOfSpeech as partOfSpeechEnumValues } from "./modules/dictionary/modules/lexemes/part-of-speech.entities";
export { PrincipalPart } from "./modules/dictionary/modules/lexemes/principal-part.entities";
export {
  Pronunciation,
  pronunciationVariants as pronunciationVariantValues,
} from "./modules/dictionary/modules/lexemes/pronunciation.entities";
export type { PronunciationVariant } from "./modules/dictionary/modules/lexemes/pronunciation.entities";
export { Translation } from "./modules/dictionary/modules/lexemes/translation.entities";
export { WordForm } from "./modules/dictionary/modules/words/word-form.entities";
export { WordLexeme } from "./modules/dictionary/modules/words/word-lexeme.entities";
export { Word } from "./modules/dictionary/modules/words/word.entities";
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
