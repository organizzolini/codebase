// 📤 Exports
export {
  DATABASE_ENTITIES as SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  databaseDataSource as sempientorDataSource,
} from "./modules/database/data-source.constants";
export { DATABASE_PROJECT as SEMPIENTOR_PROJECT } from "./modules/database/database.constants";
export { DatabaseModule as SempientorDatabaseModule } from "./modules/database/database.module";
export { DatabaseService as SempientorDatabaseService } from "./modules/database/database.service";
export {
  assayVerdict,
  Coinage,
  CoinagePart,
  reviewDecisionKind,
} from "./modules/database/modules/coinages/coinages.entities";
export type {
  AssayVerdict,
  ReviewDecisionKind,
} from "./modules/database/modules/coinages/coinages.entities";
export { CorpusFrequency } from "./modules/database/modules/corpus-frequencies/corpus-frequencies.entities";
export {
  PhonotacticGap,
  SemanticGap,
} from "./modules/database/modules/gaps/gaps.entities";
export {
  Pronunciation,
  pronunciationSource,
  Sense,
  Word,
} from "./modules/database/modules/lexicon/lexicon.entities";
export type { PronunciationSource } from "./modules/database/modules/lexicon/lexicon.entities";
export {
  MorphemeSense,
  MorphemeSenseMember,
} from "./modules/database/modules/morpheme-senses/morpheme-senses.entities";
export {
  Morpheme,
  morphemeKind,
  MorphemePartOfSpeech,
  WordMorpheme,
} from "./modules/database/modules/morphemes/morphemes.entities";
export type { MorphemeKind } from "./modules/database/modules/morphemes/morphemes.entities";
export {
  PhonotacticBiphone,
  PhonotacticSegment,
  syllableSlot,
} from "./modules/database/modules/phonotactics/phonotactics.entities";
export type { SyllableSlot } from "./modules/database/modules/phonotactics/phonotactics.entities";
export {
  Survey,
  surveyKind,
} from "./modules/database/modules/surveys/surveys.entities";
export type { SurveyKind } from "./modules/database/modules/surveys/surveys.entities";
export { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
export { DataSource, Repository } from "typeorm";
