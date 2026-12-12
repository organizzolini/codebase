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
  Affix,
  affixKind,
  affixKinds,
  WordAffix,
} from "./modules/database/modules/affixes/affixes.entities";
export type { AffixKind } from "./modules/database/modules/affixes/affixes.entities";
export {
  CoinageReading,
  CoinageReadingPart,
} from "./modules/database/modules/coinages/coinage-readings.entities";
export { Coinage } from "./modules/database/modules/coinages/coinages.entities";
export { CorpusFrequency } from "./modules/database/modules/corpus-frequencies/corpus-frequencies.entities";
export {
  PhonotacticGap,
  SemanticGap,
} from "./modules/database/modules/gaps/gaps.entities";
export {
  IngestionCheckpoint,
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
  MorphemeForm,
  MorphemePartOfSpeech,
  WordMorpheme,
} from "./modules/database/modules/morphemes/morphemes.entities";
export {
  Morpheme,
  morphemeKind,
  Morphemization,
  MorphemizationPart,
  morphemizationStatus,
} from "./modules/database/modules/morphemization/morphemization.entities";
export type {
  MorphemeKind,
  MorphemizationStatus,
} from "./modules/database/modules/morphemization/morphemization.entities";
export {
  PhonotacticBiphone,
  PhonotacticSegment,
  syllableSlot,
} from "./modules/database/modules/phonotactics/phonotactics.entities";
export type { SyllableSlot } from "./modules/database/modules/phonotactics/phonotactics.entities";
export {
  ReviewDecision,
  reviewDecisionKind,
} from "./modules/database/modules/review-decisions/review-decisions.entities";
export type { ReviewDecisionKind } from "./modules/database/modules/review-decisions/review-decisions.entities";
export { SemanticCell } from "./modules/database/modules/semantic-cells/semantic-cells.entities";
export {
  assayVerdict,
  attestationSource,
  Candidate,
  CandidatePart,
  modelAssay,
  ModelVerdict,
  Occupancy,
  Survey,
  surveyKind,
} from "./modules/database/modules/surveys/surveys.entities";
export type {
  AssayVerdict,
  AttestationSource,
  ModelAssay,
  SurveyKind,
} from "./modules/database/modules/surveys/surveys.entities";
export { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
export { DataSource, Repository } from "typeorm";
