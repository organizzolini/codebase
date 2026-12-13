// 📤 Exports
export { AFFIX_KINDS as SEMPIENTOR_AFFIX_KINDS } from "./modules/cluster-affix-senses/cluster-affix-senses.constants";
export { ClusterAffixSensesModule as SempientorClusterAffixSensesModule } from "./modules/cluster-affix-senses/cluster-affix-senses.module";
export { ClusterAffixSensesService as SempientorClusterAffixSensesService } from "./modules/cluster-affix-senses/cluster-affix-senses.service";
export type {
  AffixClustering,
  ClusterAffixSensesInput,
  ClusterAffixSensesSummary,
} from "./modules/cluster-affix-senses/cluster-affix-senses.types";
export { ComposeCandidatesModule as SempientorComposeCandidatesModule } from "./modules/cluster-affix-senses/modules/compose-candidates/compose-candidates.module";
export { ComposeCandidatesService as SempientorComposeCandidatesService } from "./modules/cluster-affix-senses/modules/compose-candidates/compose-candidates.service";
export type {
  AffixSenseProfile,
  ComposeCandidatesInput,
  ComposeCandidatesSummary,
  SenseComposition,
} from "./modules/cluster-affix-senses/modules/compose-candidates/compose-candidates.types";
export { CoreModule as SempientorCoreModule } from "./modules/core/core.module";
export { CoreService as SempientorCoreService } from "./modules/core/core.service";
export { IngestionModule as SempientorIngestionModule } from "./modules/core/modules/ingestion/ingestion.module";
export { IngestionService as SempientorIngestionService } from "./modules/core/modules/ingestion/ingestion.service";
export type {
  IngestionInput,
  IngestionSummary,
} from "./modules/core/modules/ingestion/ingestion.types";
export { MorphemizeModule as SempientorMorphemizeModule } from "./modules/core/modules/morphemize/morphemize.module";
export { MorphemizeService as SempientorMorphemizeService } from "./modules/core/modules/morphemize/morphemize.service";
export type {
  MorphemizeInput,
  MorphemizeSummary,
} from "./modules/core/modules/morphemize/morphemize.types";
export { PronunciationBackfillModule as SempientorPronunciationBackfillModule } from "./modules/core/modules/pronunciation-backfill/pronunciation-backfill.module";
export { PronunciationBackfillService as SempientorPronunciationBackfillService } from "./modules/core/modules/pronunciation-backfill/pronunciation-backfill.service";
export type {
  PronunciationBackfillInput,
  PronunciationBackfillSummary,
} from "./modules/core/modules/pronunciation-backfill/pronunciation-backfill.types";
export { DeterministicModelModule as SempientorDeterministicModelModule } from "./modules/deterministic-model/deterministic-model.module";
export { DeterministicModelService as SempientorDeterministicModelService } from "./modules/deterministic-model/deterministic-model.service";
export type { DeterministicModelOptions } from "./modules/deterministic-model/deterministic-model.types";
export { EmbeddingWidthError as SempientorEmbeddingWidthError } from "./modules/embed-senses/embed-senses.constants";
export { EmbedSensesModule as SempientorEmbedSensesModule } from "./modules/embed-senses/embed-senses.module";
export { EmbedSensesService as SempientorEmbedSensesService } from "./modules/embed-senses/embed-senses.service";
export type {
  EmbedSensesInput,
  EmbedSensesSummary,
} from "./modules/embed-senses/embed-senses.types";
export { InduceDefinitionsModule as SempientorInduceDefinitionsModule } from "./modules/induce-definitions/induce-definitions.module";
export { InduceDefinitionsService as SempientorInduceDefinitionsService } from "./modules/induce-definitions/induce-definitions.service";
export type {
  InduceDefinitionsInput,
  InduceDefinitionsSummary,
  InductionFailure,
} from "./modules/induce-definitions/induce-definitions.types";
export { DiffAffixSensesModule as SempientorDiffAffixSensesModule } from "./modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.module";
export { DiffAffixSensesService as SempientorDiffAffixSensesService } from "./modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.service";
export type {
  AffixDiff,
  DiffAffixSensesInput,
  DiffAffixSensesSummary,
  InducedSense,
  SenseMatch,
} from "./modules/induce-definitions/modules/diff-affix-senses/diff-affix-senses.types";
export {
  MODEL as SEMPIENTOR_MODEL,
  sempientorModelEnvironmentSchema,
} from "./modules/model/model.constants";
export { ModelModule as SempientorModelModule } from "./modules/model/model.module";
export { ModelService as SempientorModelService } from "./modules/model/model.service";
export type {
  Model as SempientorModel,
  ModelResult as SempientorModelResult,
} from "./modules/model/model.types";
export { RetrievalQualityModule as SempientorRetrievalQualityModule } from "./modules/retrieval-quality/retrieval-quality.module";
export { RetrievalQualityService as SempientorRetrievalQualityService } from "./modules/retrieval-quality/retrieval-quality.service";
export type {
  QualityGate,
  QualityReport,
  QualitySample,
  RetrievalMetrics,
} from "./modules/retrieval-quality/retrieval-quality.types";
export { SenseNotEmbeddedError as SempientorSenseNotEmbeddedError } from "./modules/similar-senses/similar-senses.constants";
export { SimilarSensesModule as SempientorSimilarSensesModule } from "./modules/similar-senses/similar-senses.module";
export { SimilarSensesService as SempientorSimilarSensesService } from "./modules/similar-senses/similar-senses.service";
export type {
  SimilarSense,
  SimilarSensesInput,
} from "./modules/similar-senses/similar-senses.types";
