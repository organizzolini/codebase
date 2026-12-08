// 📤 Exports
export { CoreModule as SempientorCoreModule } from "./modules/core/core.module";
export { CoreService as SempientorCoreService } from "./modules/core/core.service";
export { DeterministicModelModule as SempientorDeterministicModelModule } from "./modules/deterministic-model/deterministic-model.module";
export { DeterministicModelService as SempientorDeterministicModelService } from "./modules/deterministic-model/deterministic-model.service";
export type { DeterministicModelOptions } from "./modules/deterministic-model/deterministic-model.types";
export { IngestionModule as SempientorIngestionModule } from "./modules/ingestion/ingestion.module";
export { IngestionService as SempientorIngestionService } from "./modules/ingestion/ingestion.service";
export type {
  IngestionInput,
  IngestionSummary,
} from "./modules/ingestion/ingestion.types";
export { MODEL as SEMPIENTOR_MODEL } from "./modules/model/model.constants";
export { ModelModule as SempientorModelModule } from "./modules/model/model.module";
export { ModelService as SempientorModelService } from "./modules/model/model.service";
export type {
  Model as SempientorModel,
  ModelResult as SempientorModelResult,
} from "./modules/model/model.types";
export { MorphemizeModule as SempientorMorphemizeModule } from "./modules/morphemize/morphemize.module";
export { MorphemizeService as SempientorMorphemizeService } from "./modules/morphemize/morphemize.service";
export type {
  MorphemizeInput,
  MorphemizeSummary,
} from "./modules/morphemize/morphemize.types";
export { PronunciationBackfillModule as SempientorPronunciationBackfillModule } from "./modules/pronunciation-backfill/pronunciation-backfill.module";
export { PronunciationBackfillService as SempientorPronunciationBackfillService } from "./modules/pronunciation-backfill/pronunciation-backfill.service";
export type {
  PronunciationBackfillInput,
  PronunciationBackfillSummary,
} from "./modules/pronunciation-backfill/pronunciation-backfill.types";
