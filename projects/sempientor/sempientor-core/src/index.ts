// 📤 Exports
export { CoreModule as SempientorCoreModule } from "./modules/core/core.module";
export { CoreService as SempientorCoreService } from "./modules/core/core.service";
export { IngestionModule as SempientorIngestionModule } from "./modules/ingestion/ingestion.module";
export { IngestionService as SempientorIngestionService } from "./modules/ingestion/ingestion.service";
export type {
  IngestionInput,
  IngestionSummary,
} from "./modules/ingestion/ingestion.types";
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
