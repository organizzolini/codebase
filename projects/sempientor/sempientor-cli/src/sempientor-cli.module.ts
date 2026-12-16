import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { CheckpointerModule, ThreadModule } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";
import { SempientorCoreModule } from "@codebase/sempientor-core";
// Kept: the CLI depends on sempientor-db directly, though sempientor-core re-imports it.
import { SempientorDatabaseModule } from "@codebase/sempientor-db";

import { BackfillPronunciationsModule } from "./modules/backfill-pronunciations/backfill-pronunciations.module";
import { LearnPhonotacticsModule } from "./modules/backfill-pronunciations/modules/learn-phonotactics/learn-phonotactics.module";
import { EmbedModule } from "./modules/embed/embed.module";
import { ProbeModule } from "./modules/embed/modules/probe/probe.module";
import { ReduceModule } from "./modules/embed/modules/reduce/reduce.module";
import { RetrievalQualityModule } from "./modules/embed/modules/retrieval-quality/retrieval-quality.module";
import { InduceModule } from "./modules/induce/induce.module";
import { IngestModule } from "./modules/ingest/ingest.module";
import { DiscoverAffixesModule } from "./modules/morphemize/modules/discover-affixes/discover-affixes.module";
import { SemantModule } from "./modules/morphemize/modules/semant/semant.module";
import { SyntaxModule } from "./modules/morphemize/modules/syntax/syntax.module";
import { MorphemizeModule } from "./modules/morphemize/morphemize.module";
import { RenderDictionaryModule } from "./modules/review-export/modules/render-dictionary/render-dictionary.module";
import { RenderSummariesModule } from "./modules/review-export/modules/render-summaries/render-summaries.module";
import { ReviewExportModule } from "./modules/review-export/review-export.module";
import { ReviewDefineModule } from "./modules/review-import/modules/review-define/review-define.module";
import { ReviewImportModule } from "./modules/review-import/review-import.module";
import { AssayModule } from "./modules/survey/modules/assay/assay.module";
import { LoadFrequenciesModule } from "./modules/survey/modules/assay/modules/load-frequencies/load-frequencies.module";
import { SurveyModule } from "./modules/survey/survey.module";
import { environmentSchema } from "./sempientor-cli.constants";

/**
 * Root NestJS application module, named for the project: `SempientorCliModule`.
 * Each command owns a module that imports what it needs; this one registers
 * the shared pieces, the `sempientor` database connection and the commands.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: "configuration/.env",
      isGlobal: true,
      validate: (config: Record<string, unknown>) =>
        environmentSchema.parse(config),
    }),
    CheckpointerModule.forRoot({ project: "sempientor" }),
    DiscoveryModule,
    LoggerModule,
    SempientorDatabaseModule,
    ThreadModule.forRoot({ project: "sempientor" }),
    SempientorCoreModule,
    IngestModule,
    BackfillPronunciationsModule,
    MorphemizeModule,
    DiscoverAffixesModule,
    SemantModule,
    SyntaxModule,
    EmbedModule,
    RetrievalQualityModule,
    ProbeModule,
    ReduceModule,
    InduceModule,
    LearnPhonotacticsModule,
    SurveyModule,
    LoadFrequenciesModule,
    AssayModule,
    ReviewExportModule,
    ReviewImportModule,
    ReviewDefineModule,
    RenderDictionaryModule,
    RenderSummariesModule,
  ],
})
export class SempientorCliModule {}
