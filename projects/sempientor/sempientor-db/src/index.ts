// 📤 Exports
export {
  DATABASE_ENTITIES as SEMPIENTOR_DATABASE_ENTITIES,
  SEMPIENTOR_DATABASE_MIGRATIONS,
  databaseDataSource as sempientorDataSource,
} from "./modules/database/data-source.constants";
export { DATABASE_PROJECT as SEMPIENTOR_PROJECT } from "./modules/database/database.constants";
export { DatabaseModule as SempientorDatabaseModule } from "./modules/database/database.module";
export { DatabaseService as SempientorDatabaseService } from "./modules/database/database.service";
export { CoinagePart } from "./modules/database/modules/coinage/coinage-part.entities";
export {
  assayVerdict,
  reviewDecisionKind,
} from "./modules/database/modules/coinage/coinage.constants";
export { Coinage } from "./modules/database/modules/coinage/coinage.entities";
export type {
  AssayVerdict,
  ReviewDecisionKind,
} from "./modules/database/modules/coinage/coinage.types";
export { CorpusFrequency } from "./modules/database/modules/corpus-frequency/corpus-frequency.entities";
export { MorphemeSenseMember } from "./modules/database/modules/morpheme-sense/morpheme-sense-member.entities";
export { MorphemeSense } from "./modules/database/modules/morpheme-sense/morpheme-sense.entities";
export { MorphemePartOfSpeech } from "./modules/database/modules/morpheme/morpheme-part-of-speech.entities";
export { morphemeKind } from "./modules/database/modules/morpheme/morpheme.constants";
export { Morpheme } from "./modules/database/modules/morpheme/morpheme.entities";
export type { MorphemeKind } from "./modules/database/modules/morpheme/morpheme.types";
export { WordMorpheme } from "./modules/database/modules/morpheme/word-morpheme.entities";
export { PhonotacticBiphone } from "./modules/database/modules/phonotactic-segment/phonotactic-biphone.entities";
export { syllableSlot } from "./modules/database/modules/phonotactic-segment/phonotactic-segment.constants";
export { PhonotacticSegment } from "./modules/database/modules/phonotactic-segment/phonotactic-segment.entities";
export type { SyllableSlot } from "./modules/database/modules/phonotactic-segment/phonotactic-segment.types";
export { PhonotacticGap } from "./modules/database/modules/survey/phonotactic-gap.entities";
export { SemanticGap } from "./modules/database/modules/survey/semantic-gap.entities";
export { surveyKind } from "./modules/database/modules/survey/survey.constants";
export { Survey } from "./modules/database/modules/survey/survey.entities";
export type { SurveyKind } from "./modules/database/modules/survey/survey.types";
export { Pronunciation } from "./modules/database/modules/word/pronunciation.entities";
export { Sense } from "./modules/database/modules/word/sense.entities";
export { pronunciationSource } from "./modules/database/modules/word/word.constants";
export { Word } from "./modules/database/modules/word/word.entities";
export type { PronunciationSource } from "./modules/database/modules/word/word.types";
export { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
export { DataSource, Repository } from "typeorm";
