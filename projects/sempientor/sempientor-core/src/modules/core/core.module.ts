import { Module } from "@nestjs/common";

import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { CoreService } from "./core.service";
import { DiffAffixSensesModule } from "./modules/diff-affix-senses/diff-affix-senses.module";
import { DiscoverAffixesModule } from "./modules/discover-affixes/discover-affixes.module";
import { IngestionModule } from "./modules/ingestion/ingestion.module";
import { LearnPhonotacticsModule } from "./modules/learn-phonotactics/learn-phonotactics.module";
import { MorphemizeModule } from "./modules/morphemize/morphemize.module";
import { PronunciationBackfillModule } from "./modules/pronunciation-backfill/pronunciation-backfill.module";
import { ScoreWordlikenessModule } from "./modules/score-wordlikeness/score-wordlikeness.module";
import { SurveyPhonotacticModule } from "./modules/survey-phonotactic/survey-phonotactic.module";

/**
 * Wires up the sempientor logic over the shared database module and exposes
 * its database-only entry services: ingestion, morphemization, affix discovery
 * and diffing, pronunciation backfill, phonotactics, wordlikeness, and the
 * phonotactic survey.
 */
@Module({
  controllers: [],
  exports: [
    CoreService,
    DiffAffixSensesModule,
    DiscoverAffixesModule,
    IngestionModule,
    LearnPhonotacticsModule,
    MorphemizeModule,
    PronunciationBackfillModule,
    ScoreWordlikenessModule,
    SurveyPhonotacticModule,
  ],
  imports: [
    SempientorDatabaseModule,
    DiffAffixSensesModule,
    DiscoverAffixesModule,
    IngestionModule,
    LearnPhonotacticsModule,
    MorphemizeModule,
    PronunciationBackfillModule,
    ScoreWordlikenessModule,
    SurveyPhonotacticModule,
  ],
  providers: [CoreService],
})
export class CoreModule {}
