import { createMock } from "@golevelup/ts-vitest";
import { Global, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { SempientorCoreModule } from "@codebase/sempientor-core";
import { DataSource, SempientorDatabaseModule } from "@codebase/sempientor-db";

import { BackfillPronunciationsCommand } from "./modules/backfill-pronunciations/backfill-pronunciations.command";
import { BackfillPronunciationsModule } from "./modules/backfill-pronunciations/backfill-pronunciations.module";
import { LearnPhonotacticsCommand } from "./modules/backfill-pronunciations/modules/learn-phonotactics/learn-phonotactics.command";
import { LearnPhonotacticsModule } from "./modules/backfill-pronunciations/modules/learn-phonotactics/learn-phonotactics.module";
import { EmbedCommand } from "./modules/embed/embed.command";
import { EmbedModule } from "./modules/embed/embed.module";
import { ProbeCommand } from "./modules/embed/modules/probe/probe.command";
import { ProbeModule } from "./modules/embed/modules/probe/probe.module";
import { ReduceCommand } from "./modules/embed/modules/reduce/reduce.command";
import { ReduceModule } from "./modules/embed/modules/reduce/reduce.module";
import { RetrievalQualityCommand } from "./modules/embed/modules/retrieval-quality/retrieval-quality.command";
import { RetrievalQualityModule } from "./modules/embed/modules/retrieval-quality/retrieval-quality.module";
import { InduceCommand } from "./modules/induce/induce.command";
import { InduceModule } from "./modules/induce/induce.module";
import { IngestModule } from "./modules/ingest/ingest.module";
import { DiscoverAffixesCommand } from "./modules/morphemize/modules/discover-affixes/discover-affixes.command";
import { DiscoverAffixesModule } from "./modules/morphemize/modules/discover-affixes/discover-affixes.module";
import { SemantCommand } from "./modules/morphemize/modules/semant/semant.command";
import { SemantModule } from "./modules/morphemize/modules/semant/semant.module";
import { SyntaxCommand } from "./modules/morphemize/modules/syntax/syntax.command";
import { SyntaxModule } from "./modules/morphemize/modules/syntax/syntax.module";
import { MorphemizeModule } from "./modules/morphemize/morphemize.module";
import { RenderDictionaryCommand } from "./modules/review-export/modules/render-dictionary/render-dictionary.command";
import { RenderDictionaryModule } from "./modules/review-export/modules/render-dictionary/render-dictionary.module";
import { RenderSummariesCommand } from "./modules/review-export/modules/render-summaries/render-summaries.command";
import { RenderSummariesModule } from "./modules/review-export/modules/render-summaries/render-summaries.module";
import { ReviewExportCommand } from "./modules/review-export/review-export.command";
import { ReviewExportModule } from "./modules/review-export/review-export.module";
import { ReviewDefineCommand } from "./modules/review-import/modules/review-define/review-define.command";
import { ReviewDefineModule } from "./modules/review-import/modules/review-define/review-define.module";
import { ReviewImportCommand } from "./modules/review-import/review-import.command";
import { ReviewImportModule } from "./modules/review-import/review-import.module";
import { AssayCommand } from "./modules/survey/modules/assay/assay.command";
import { AssayModule } from "./modules/survey/modules/assay/assay.module";
import { LoadFrequenciesCommand } from "./modules/survey/modules/assay/modules/load-frequencies/load-frequencies.command";
import { LoadFrequenciesModule } from "./modules/survey/modules/assay/modules/load-frequencies/load-frequencies.module";
import { SurveyCommand } from "./modules/survey/survey.command";
import { SurveyModule } from "./modules/survey/survey.module";
import { environmentSchema } from "./sempientor-cli.constants";
import { SempientorCliModule } from "./sempientor-cli.module";

/** Stands in for the global TypeORM connection the commands' services inject. */
@Global()
@Module({
  exports: [DataSource],
  providers: [{ provide: DataSource, useValue: createMock<DataSource>() }],
})
class ConnectionStandInModule {}

describe("sempientor-cli module", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("imports the database, core and every command module", () => {
    const imports: unknown = Reflect.getMetadata(
      "imports",
      SempientorCliModule,
    );

    expect(imports).toStrictEqual(
      expect.arrayContaining([
        SempientorDatabaseModule,
        SempientorCoreModule,
        IngestModule,
        BackfillPronunciationsModule,
        LearnPhonotacticsModule,
        MorphemizeModule,
        DiscoverAffixesModule,
        SemantModule,
        SyntaxModule,
        EmbedModule,
        RetrievalQualityModule,
        ProbeModule,
        ReduceModule,
        InduceModule,
        AssayModule,
        ReviewExportModule,
        ReviewImportModule,
        ReviewDefineModule,
        RenderDictionaryModule,
        RenderSummariesModule,
        LoadFrequenciesModule,
      ]),
    );
  });

  it("validates the environment with the environment schema", async () => {
    const forRootSpy = vi.spyOn(ConfigModule, "forRoot");

    // `forRoot` runs as the module file evaluates, so evaluate it afresh.
    vi.resetModules();
    await import("./sempientor-cli.module");

    const options = forRootSpy.mock.calls[0]?.[0];

    expect(options?.validate?.({})).toMatchObject({
      SEMPIENTOR_POSTGRES_SCHEMA: "sempientor",
    });
  });

  it("resolves the model commands through the real container with every OpenRouter variable unset", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", undefined);
    vi.stubEnv("OPENROUTER_MODEL", undefined);
    vi.stubEnv("OPENROUTER_EMBEDDING_MODEL", undefined);

    const module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          ignoreEnvFile: true,
          isGlobal: true,
          validate: (config: Record<string, unknown>) =>
            environmentSchema.parse(config),
        }),
        LoggerModule,
        ConnectionStandInModule,
        DiscoverAffixesModule,
        SemantModule,
        SyntaxModule,
        EmbedModule,
        RetrievalQualityModule,
        ProbeModule,
        ReduceModule,
        InduceModule,
        AssayModule,
        ReviewExportModule,
        ReviewImportModule,
        ReviewDefineModule,
        RenderDictionaryModule,
        RenderSummariesModule,
        LoadFrequenciesModule,
        LearnPhonotacticsModule,
        SurveyModule,
        BackfillPronunciationsModule,
      ],
    })
      // The checkpointing modules import the real connection; the stand-in replaces it.
      .overrideProvider(DataSource)
      .useValue(createMock<DataSource>())
      .compile();

    expect(module.get(EmbedCommand)).toBeInstanceOf(EmbedCommand);
    expect(module.get(InduceCommand)).toBeInstanceOf(InduceCommand);
    expect(module.get(AssayCommand)).toBeInstanceOf(AssayCommand);
    expect(module.get(ReviewExportCommand)).toBeInstanceOf(ReviewExportCommand);
    expect(module.get(ReviewImportCommand)).toBeInstanceOf(ReviewImportCommand);
    expect(module.get(ReviewDefineCommand)).toBeInstanceOf(ReviewDefineCommand);
    expect(module.get(RenderDictionaryCommand)).toBeInstanceOf(
      RenderDictionaryCommand,
    );
    expect(module.get(RenderSummariesCommand)).toBeInstanceOf(
      RenderSummariesCommand,
    );
    expect(module.get(LoadFrequenciesCommand)).toBeInstanceOf(
      LoadFrequenciesCommand,
    );
    expect(module.get(LearnPhonotacticsCommand)).toBeInstanceOf(
      LearnPhonotacticsCommand,
    );
    expect(module.get(SurveyCommand)).toBeInstanceOf(SurveyCommand);
    expect(module.get(BackfillPronunciationsCommand)).toBeInstanceOf(
      BackfillPronunciationsCommand,
    );
    expect(module.get(RetrievalQualityCommand)).toBeInstanceOf(
      RetrievalQualityCommand,
    );
    expect(module.get(ProbeCommand)).toBeInstanceOf(ProbeCommand);
    expect(module.get(ReduceCommand)).toBeInstanceOf(ReduceCommand);
    expect(module.get(DiscoverAffixesCommand)).toBeInstanceOf(
      DiscoverAffixesCommand,
    );
    expect(module.get(SemantCommand)).toBeInstanceOf(SemantCommand);
    expect(module.get(SyntaxCommand)).toBeInstanceOf(SyntaxCommand);
  });
});
