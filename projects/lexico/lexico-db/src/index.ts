// 📤 Exports
export { LEXICO_DATABASE_MIGRATIONS } from "./modules/database/data-source.constants";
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
} from "./modules/database/database.constants";
export {
  DatabaseModule,
  DatabaseModule as LexicoDatabaseModule,
} from "./modules/database/database.module";
export {
  DatabaseService,
  DatabaseService as LexicoDatabaseService,
} from "./modules/database/database.service";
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
} from "./modules/database/database.types";
export { AdjectivalForm } from "./modules/dictionary/modules/forms/adjectival-form.entities";
export { AdverbForm } from "./modules/dictionary/modules/forms/adverb-form.entities";
export { FiniteVerbForm } from "./modules/dictionary/modules/forms/finite-verb-form.entities";
export { Form } from "./modules/dictionary/modules/forms/form.entities";
export { GerundForm } from "./modules/dictionary/modules/forms/gerund-form.entities";
export { InfinitiveForm } from "./modules/dictionary/modules/forms/infinitive-form.entities";
export { NominalForm } from "./modules/dictionary/modules/forms/nominal-form.entities";
export { ParticipleForm } from "./modules/dictionary/modules/forms/participle-form.entities";
export { SupineForm } from "./modules/dictionary/modules/forms/supine-form.entities";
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
} from "./modules/literature/author.entities";
export { Line } from "./modules/literature/line.entities";
export {
  Text,
  type TextCollection,
  textCollection,
  textCollections,
} from "./modules/literature/text.entities";
export { Token } from "./modules/literature/token.entities";
export { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
export { DataSource, In, Repository } from "typeorm";
