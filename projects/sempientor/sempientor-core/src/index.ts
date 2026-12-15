// 📤 Exports
export { ClusterAffixSensesModule as SempientorClusterAffixSensesModule } from "./modules/cluster-affix-senses/cluster-affix-senses.module";
export { ClusterAffixSensesService as SempientorClusterAffixSensesService } from "./modules/cluster-affix-senses/cluster-affix-senses.service";
export type {
  AffixClustering,
  ClusterAffixSensesInput,
  ClusterAffixSensesSummary,
} from "./modules/cluster-affix-senses/cluster-affix-senses.types";
export { ComposeCandidatesModule as SempientorComposeCandidatesModule } from "./modules/compose-candidates/compose-candidates.module";
export { ComposeCandidatesService as SempientorComposeCandidatesService } from "./modules/compose-candidates/compose-candidates.service";
export type {
  AffixSense,
  AffixSenseProfile,
  ComposeCandidatesInput,
  ComposeCandidatesSummary,
  MorphemeInSequence,
  MorphemeSequence,
  SenseComposition,
  WordSense,
} from "./modules/compose-candidates/compose-candidates.types";
export { AssaySurveyModule as SempientorAssaySurveyModule } from "./modules/compose-candidates/modules/assay-survey/assay-survey.module";
export { AssaySurveyService as SempientorAssaySurveyService } from "./modules/compose-candidates/modules/assay-survey/assay-survey.service";
export type {
  AssaySurveyInput,
  AssaySurveySummary,
  FormSummary,
  MeaningSummary,
} from "./modules/compose-candidates/modules/assay-survey/assay-survey.types";
export { AttestCandidatesModule as SempientorAttestCandidatesModule } from "./modules/compose-candidates/modules/assay-survey/modules/attest-candidates/attest-candidates.module";
export { AttestCandidatesService as SempientorAttestCandidatesService } from "./modules/compose-candidates/modules/assay-survey/modules/attest-candidates/attest-candidates.service";
export type {
  LoadFrequenciesFileInput,
  LoadFrequenciesSummary,
} from "./modules/compose-candidates/modules/assay-survey/modules/attest-candidates/attest-candidates.types";
export { DefineCoinagesModule as SempientorDefineCoinagesModule } from "./modules/compose-candidates/modules/define-coinages/define-coinages.module";
export { DefineCoinagesService as SempientorDefineCoinagesService } from "./modules/compose-candidates/modules/define-coinages/define-coinages.service";
export type {
  DefineCoinagesInput,
  DefineCoinagesSummary,
  DefinitionFailure,
} from "./modules/compose-candidates/modules/define-coinages/define-coinages.types";
export { SurveyNotFoundError as SempientorSurveyNotFoundError } from "./modules/compose-candidates/modules/export-candidates/export-candidates.constants";
export { ExportCandidatesModule as SempientorExportCandidatesModule } from "./modules/compose-candidates/modules/export-candidates/export-candidates.module";
export { ExportCandidatesService as SempientorExportCandidatesService } from "./modules/compose-candidates/modules/export-candidates/export-candidates.service";
export type {
  CandidateEvidence,
  ExportCandidatesInput,
  ExportedCandidates,
} from "./modules/compose-candidates/modules/export-candidates/export-candidates.types";
export {
  ReviewFormatError as SempientorReviewFormatError,
  ReviewRowError as SempientorReviewRowError,
} from "./modules/compose-candidates/modules/import-review/import-review.constants";
export { ImportReviewModule as SempientorImportReviewModule } from "./modules/compose-candidates/modules/import-review/import-review.module";
export { ImportReviewService as SempientorImportReviewService } from "./modules/compose-candidates/modules/import-review/import-review.service";
export type {
  AwaitingDefinition,
  DecisionTally,
  ImportReviewInput,
  ImportReviewSummary,
  ReviewRowIssue,
} from "./modules/compose-candidates/modules/import-review/import-review.types";
export {
  CandidateNotFoundError as SempientorCandidateNotFoundError,
  CoinageConflictError as SempientorCoinageConflictError,
  SemanticCellError as SempientorSemanticCellError,
} from "./modules/compose-candidates/modules/record-coinages/record-coinages.constants";
export { RecordCoinagesModule as SempientorRecordCoinagesModule } from "./modules/compose-candidates/modules/record-coinages/record-coinages.module";
export { RecordCoinagesService as SempientorRecordCoinagesService } from "./modules/compose-candidates/modules/record-coinages/record-coinages.service";
export type {
  ReadCoinageInput,
  RecordCoinageInput,
  RecordedCoinage,
  RevisedCoinage,
  Coinage as SempientorCoinage,
} from "./modules/compose-candidates/modules/record-coinages/record-coinages.types";
export { RenderDictionaryModule as SempientorRenderDictionaryModule } from "./modules/compose-candidates/modules/render-dictionary/render-dictionary.module";
export { RenderDictionaryService as SempientorRenderDictionaryService } from "./modules/compose-candidates/modules/render-dictionary/render-dictionary.service";
export type { RenderedDictionary } from "./modules/compose-candidates/modules/render-dictionary/render-dictionary.types";
export { RenderSummariesModule as SempientorRenderSummariesModule } from "./modules/compose-candidates/modules/render-summaries/render-summaries.module";
export { RenderSummariesService as SempientorRenderSummariesService } from "./modules/compose-candidates/modules/render-summaries/render-summaries.service";
export type {
  RenderedSummaries,
  SummaryFile,
} from "./modules/compose-candidates/modules/render-summaries/render-summaries.types";
export { MorphemizeWordModule as SempientorMorphemizeWordModule } from "./modules/compose-candidates/modules/semant/modules/morphemize-word/morphemize-word.module";
export { MorphemizeWordService as SempientorMorphemizeWordService } from "./modules/compose-candidates/modules/semant/modules/morphemize-word/morphemize-word.service";
export type {
  MorphemizedWord,
  MorphemizeWordInput,
} from "./modules/compose-candidates/modules/semant/modules/morphemize-word/morphemize-word.types";
export {
  SEMANT_FORMATS as SEMPIENTOR_SEMANT_FORMATS,
  SEMANT_MAXIMUM_READINGS as SEMPIENTOR_SEMANT_MAXIMUM_READINGS,
  SemantConfigurationError as SempientorSemantConfigurationError,
  SemantInputError as SempientorSemantInputError,
  SemantModelError as SempientorSemantModelError,
} from "./modules/compose-candidates/modules/semant/semant.constants";
export { SemantModule as SempientorSemantModule } from "./modules/compose-candidates/modules/semant/semant.module";
export { SemantService as SempientorSemantService } from "./modules/compose-candidates/modules/semant/semant.service";
export type {
  SemantDictionaryEntry,
  SemantDictionarySense,
  SemantFormat,
  SemantInput,
  SemantReading,
  SemantResult,
} from "./modules/compose-candidates/modules/semant/semant.types";
export { renderSemant as renderSempientorSemant } from "./modules/compose-candidates/modules/semant/semant.utilities";
export { SenseNotEmbeddedError as SempientorSenseNotEmbeddedError } from "./modules/compose-candidates/modules/similar-senses/similar-senses.constants";
export { SimilarSensesModule as SempientorSimilarSensesModule } from "./modules/compose-candidates/modules/similar-senses/similar-senses.module";
export { SimilarSensesService as SempientorSimilarSensesService } from "./modules/compose-candidates/modules/similar-senses/similar-senses.service";
export type {
  SimilarSense,
  SimilarSensesInput,
} from "./modules/compose-candidates/modules/similar-senses/similar-senses.types";
export { ComposeCandidatesFromMatchesModule as SempientorComposeCandidatesFromMatchesModule } from "./modules/compose-candidates/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.module";
export { ComposeCandidatesFromMatchesService as SempientorComposeCandidatesFromMatchesService } from "./modules/compose-candidates/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.service";
export type {
  CandidateMeaning,
  CandidatePart,
  ComposedCandidate,
  ComposedCandidates,
  ComposeFromMatchesInput,
  ComposeReason,
  MeaningJudge,
  MeaningJudgeInput,
  ScreeningCounts,
  ScreeningFlags,
  ScreeningReason,
} from "./modules/compose-candidates/modules/syntax/modules/compose-candidates-from-matches/compose-candidates-from-matches.types";
export { MatchMorphemesModule as SempientorMatchMorphemesModule } from "./modules/compose-candidates/modules/syntax/modules/match-morphemes/match-morphemes.module";
export { MatchMorphemesService as SempientorMatchMorphemesService } from "./modules/compose-candidates/modules/syntax/modules/match-morphemes/match-morphemes.service";
export type {
  MatchedAffix,
  MatchedRoot,
  MatchMorphemesInput,
  MorphemeMatches,
  MorphemeMatchesReason,
} from "./modules/compose-candidates/modules/syntax/modules/match-morphemes/match-morphemes.types";
export {
  RankingConfigurationError as SempientorRankingConfigurationError,
  RankingModelError as SempientorRankingModelError,
} from "./modules/compose-candidates/modules/syntax/modules/rank-candidates/rank-candidates.constants";
export { RankCandidatesModule as SempientorRankCandidatesModule } from "./modules/compose-candidates/modules/syntax/modules/rank-candidates/rank-candidates.module";
export { RankCandidatesService as SempientorRankCandidatesService } from "./modules/compose-candidates/modules/syntax/modules/rank-candidates/rank-candidates.service";
export type {
  CandidateCommentary,
  CommentaryFailure,
  CommentedCandidates,
  CommentInput,
  RankComponents,
  RankedCandidate,
  RankOptions,
} from "./modules/compose-candidates/modules/syntax/modules/rank-candidates/rank-candidates.types";
export {
  SYNTAX_FORMATS as SEMPIENTOR_SYNTAX_FORMATS,
  SYNTAX_MAXIMUM_LIMIT as SEMPIENTOR_SYNTAX_MAXIMUM_LIMIT,
  SyntaxConfigurationError as SempientorSyntaxConfigurationError,
  SyntaxInputError as SempientorSyntaxInputError,
} from "./modules/compose-candidates/modules/syntax/syntax.constants";
export { SyntaxModule as SempientorSyntaxModule } from "./modules/compose-candidates/modules/syntax/syntax.module";
export { SyntaxService as SempientorSyntaxService } from "./modules/compose-candidates/modules/syntax/syntax.service";
export type {
  SyntaxCandidate,
  SyntaxFlags,
  SyntaxFormat,
  SyntaxInput,
  SyntaxPart,
  SyntaxReason,
  SyntaxResult,
  SyntaxScores,
} from "./modules/compose-candidates/modules/syntax/syntax.types";
export { renderSyntax as renderSempientorSyntax } from "./modules/compose-candidates/modules/syntax/syntax.utilities";
export {
  SynthesisConfigurationError as SempientorSynthesisConfigurationError,
  SynthesisModelError as SempientorSynthesisModelError,
} from "./modules/compose-candidates/modules/synthesize-definitions/synthesize-definitions.constants";
export { SynthesizeDefinitionsModule as SempientorSynthesizeDefinitionsModule } from "./modules/compose-candidates/modules/synthesize-definitions/synthesize-definitions.module";
export { SynthesizeDefinitionsService as SempientorSynthesizeDefinitionsService } from "./modules/compose-candidates/modules/synthesize-definitions/synthesize-definitions.service";
export type {
  Synthesis,
  SynthesisFailure,
  SynthesizedDefinitions,
  SynthesizeDefinitionsInput,
  SynthesizedSequence,
} from "./modules/compose-candidates/modules/synthesize-definitions/synthesize-definitions.types";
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
export { LearnPhonotacticsModule as SempientorLearnPhonotacticsModule } from "./modules/core/modules/pronunciation-backfill/modules/learn-phonotactics/learn-phonotactics.module";
export { LearnPhonotacticsService as SempientorLearnPhonotacticsService } from "./modules/core/modules/pronunciation-backfill/modules/learn-phonotactics/learn-phonotactics.service";
export type {
  LearnPhonotacticsInput,
  LearnPhonotacticsSummary,
} from "./modules/core/modules/pronunciation-backfill/modules/learn-phonotactics/learn-phonotactics.types";
export { FLOOR_PROBABILITY as SEMPIENTOR_WORDLIKENESS_FLOOR } from "./modules/core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.constants";
export { ScoreWordlikenessModule as SempientorScoreWordlikenessModule } from "./modules/core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.module";
export { ScoreWordlikenessService as SempientorScoreWordlikenessService } from "./modules/core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.service";
export type {
  BiphoneProbability,
  ModelOptions,
  SegmentProbability,
  WordlikenessModel,
  WordlikenessScore,
} from "./modules/core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.types";
export {
  buildWordlikenessModel as buildSempientorWordlikenessModel,
  scoreSyllables as scoreSempientorSyllables,
  scoreTranscription as scoreSempientorTranscription,
} from "./modules/core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.utilities";
export { SurveyPhonotacticModule as SempientorSurveyPhonotacticModule } from "./modules/core/modules/pronunciation-backfill/modules/survey-phonotactic/survey-phonotactic.module";
export { SurveyPhonotacticService as SempientorSurveyPhonotacticService } from "./modules/core/modules/pronunciation-backfill/modules/survey-phonotactic/survey-phonotactic.service";
export type {
  RankedGap,
  SurveyPhonotacticInput,
  SurveyPhonotacticSummary,
} from "./modules/core/modules/pronunciation-backfill/modules/survey-phonotactic/survey-phonotactic.types";
export { PronunciationBackfillModule as SempientorPronunciationBackfillModule } from "./modules/core/modules/pronunciation-backfill/pronunciation-backfill.module";
export { PronunciationBackfillService as SempientorPronunciationBackfillService } from "./modules/core/modules/pronunciation-backfill/pronunciation-backfill.service";
export type {
  PronunciationBackfillInput,
  PronunciationBackfillSummary,
} from "./modules/core/modules/pronunciation-backfill/pronunciation-backfill.types";
export { DeterministicModelModule as SempientorDeterministicModelModule } from "./modules/deterministic-model/deterministic-model.module";
export { DeterministicModelService as SempientorDeterministicModelService } from "./modules/deterministic-model/deterministic-model.service";
export type { DeterministicModelOptions } from "./modules/deterministic-model/deterministic-model.types";
export { DiffAffixSensesModule as SempientorDiffAffixSensesModule } from "./modules/diff-affix-senses/diff-affix-senses.module";
export { DiffAffixSensesService as SempientorDiffAffixSensesService } from "./modules/diff-affix-senses/diff-affix-senses.service";
export type {
  AffixDiff,
  DiffAffixSensesInput,
  DiffAffixSensesSummary,
  InducedSense,
  SenseMatch,
} from "./modules/diff-affix-senses/diff-affix-senses.types";
export { DiscoverAffixesModule as SempientorDiscoverAffixesModule } from "./modules/discover-affixes/discover-affixes.module";
export { DiscoverAffixesService as SempientorDiscoverAffixesService } from "./modules/discover-affixes/discover-affixes.service";
export type {
  DiscoverAffixesInput,
  DiscoverAffixesSummary,
} from "./modules/discover-affixes/discover-affixes.types";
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
export {
  AmbiguousSenseError as SempientorAmbiguousSenseError,
  ProbeExpressionError as SempientorProbeExpressionError,
  UnknownSenseError as SempientorUnknownSenseError,
  ZeroPointError as SempientorZeroPointError,
} from "./modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.constants";
export { ProbePointsModule as SempientorProbePointsModule } from "./modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.module";
export { ProbePointsService as SempientorProbePointsService } from "./modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.service";
export type {
  ProbeMatch,
  ProbeOperand,
  ProbePointsInput,
} from "./modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.types";
export { parseProbeExpression as parseSempientorProbeExpression } from "./modules/survey-semantic/modules/reduce-domain/modules/probe-points/probe-points.utilities";
export {
  EmptyDomainError as SempientorEmptyDomainError,
  ZeroAxisError as SempientorZeroAxisError,
} from "./modules/survey-semantic/modules/reduce-domain/reduce-domain.constants";
export { ReduceDomainModule as SempientorReduceDomainModule } from "./modules/survey-semantic/modules/reduce-domain/reduce-domain.module";
export { ReduceDomainService as SempientorReduceDomainService } from "./modules/survey-semantic/modules/reduce-domain/reduce-domain.service";
export type {
  ReducedAxis,
  AxisInput as ReduceDomainAxisInput,
  ReduceDomainInput,
  ReducedPoint,
  ReducedSubspace,
} from "./modules/survey-semantic/modules/reduce-domain/reduce-domain.types";
export { parseAxis as parseSempientorAxis } from "./modules/survey-semantic/modules/reduce-domain/reduce-domain.utilities";
export { SurveySemanticModule as SempientorSurveySemanticModule } from "./modules/survey-semantic/survey-semantic.module";
export { SurveySemanticService as SempientorSurveySemanticService } from "./modules/survey-semantic/survey-semantic.service";
export type {
  BinnedAxis,
  CellBound,
  CellNeighbor,
  CellRecord,
  RankedCell,
  SurveySemanticInput,
  SurveySemanticSummary,
} from "./modules/survey-semantic/survey-semantic.types";
