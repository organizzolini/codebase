import { createMock } from "@golevelup/ts-vitest";
import { Global, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { SempientorCoreModule } from "@codebase/sempientor-core";
import { DataSource, SempientorDatabaseModule } from "@codebase/sempientor-db";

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
    vi.resetModules();
  });

  it("imports the database, core and every command module", async () => {
    const { SempientorCliModule } = await import("./sempientor-cli.module");
    const { AssayModule } = await import("./modules/assay/assay.module");
    const { ReviewDefineModule } =
      await import("./modules/review-import/modules/review-define/review-define.module");
    const { RenderDictionaryModule } =
      await import("./modules/review-export/modules/render-dictionary/render-dictionary.module");
    const { RenderSummariesModule } =
      await import("./modules/review-export/modules/render-summaries/render-summaries.module");
    const { ReviewExportModule } =
      await import("./modules/review-export/review-export.module");
    const { ReviewImportModule } =
      await import("./modules/review-import/review-import.module");
    const { LoadFrequenciesModule } =
      await import("./modules/load-frequencies/load-frequencies.module");
    const { BackfillPronunciationsModule } =
      await import("./modules/backfill-pronunciations/backfill-pronunciations.module");
    const { IngestModule } = await import("./modules/ingest/ingest.module");
    const { LearnPhonotacticsModule } =
      await import("./modules/learn-phonotactics/learn-phonotactics.module");
    const { InduceModule } = await import("./modules/induce/induce.module");
    const { MorphemizeModule } =
      await import("./modules/morphemize/morphemize.module");
    const { DiscoverAffixesModule } =
      await import("./modules/morphemize/modules/discover-affixes/discover-affixes.module");
    const { SemantModule } =
      await import("./modules/morphemize/modules/semant/semant.module");
    const { SyntaxModule } =
      await import("./modules/morphemize/modules/syntax/syntax.module");
    const { EmbedSensesModule } =
      await import("./modules/embed-senses/embed-senses.module");
    const { RetrievalQualityModule } =
      await import("./modules/retrieval-quality/retrieval-quality.module");
    const { ProbeModule } =
      await import("./modules/embed-senses/modules/probe/probe.module");
    const { ReduceModule } =
      await import("./modules/embed-senses/modules/reduce/reduce.module");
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
        EmbedSensesModule,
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

    const { environmentSchema } = await import("./sempientor-cli.constants");
    const { AssayCommand } = await import("./modules/assay/assay.command");
    const { AssayModule } = await import("./modules/assay/assay.module");
    const { LoadFrequenciesCommand } =
      await import("./modules/load-frequencies/load-frequencies.command");
    const { LoadFrequenciesModule } =
      await import("./modules/load-frequencies/load-frequencies.module");
    const { EmbedSensesCommand } =
      await import("./modules/embed-senses/embed-senses.command");
    const { EmbedSensesModule } =
      await import("./modules/embed-senses/embed-senses.module");
    const { InduceCommand } = await import("./modules/induce/induce.command");
    const { InduceModule } = await import("./modules/induce/induce.module");
    const { RetrievalQualityCommand } =
      await import("./modules/retrieval-quality/retrieval-quality.command");
    const { RetrievalQualityModule } =
      await import("./modules/retrieval-quality/retrieval-quality.module");
    const { ProbeCommand } =
      await import("./modules/embed-senses/modules/probe/probe.command");
    const { ProbeModule } =
      await import("./modules/embed-senses/modules/probe/probe.module");
    const { ReduceCommand } =
      await import("./modules/embed-senses/modules/reduce/reduce.command");
    const { ReduceModule } =
      await import("./modules/embed-senses/modules/reduce/reduce.module");
    const { LearnPhonotacticsCommand } =
      await import("./modules/learn-phonotactics/learn-phonotactics.command");
    const { LearnPhonotacticsModule } =
      await import("./modules/learn-phonotactics/learn-phonotactics.module");
    const { RenderDictionaryCommand } =
      await import("./modules/review-export/modules/render-dictionary/render-dictionary.command");
    const { RenderDictionaryModule } =
      await import("./modules/review-export/modules/render-dictionary/render-dictionary.module");
    const { RenderSummariesCommand } =
      await import("./modules/review-export/modules/render-summaries/render-summaries.command");
    const { RenderSummariesModule } =
      await import("./modules/review-export/modules/render-summaries/render-summaries.module");
    const { ReviewDefineCommand } =
      await import("./modules/review-import/modules/review-define/review-define.command");
    const { ReviewDefineModule } =
      await import("./modules/review-import/modules/review-define/review-define.module");
    const { ReviewExportCommand } =
      await import("./modules/review-export/review-export.command");
    const { ReviewExportModule } =
      await import("./modules/review-export/review-export.module");
    const { ReviewImportCommand } =
      await import("./modules/review-import/review-import.command");
    const { ReviewImportModule } =
      await import("./modules/review-import/review-import.module");
    const { DiscoverAffixesCommand } =
      await import("./modules/morphemize/modules/discover-affixes/discover-affixes.command");
    const { DiscoverAffixesModule } =
      await import("./modules/morphemize/modules/discover-affixes/discover-affixes.module");
    const { SemantCommand } =
      await import("./modules/morphemize/modules/semant/semant.command");
    const { SemantModule } =
      await import("./modules/morphemize/modules/semant/semant.module");
    const { SyntaxCommand } =
      await import("./modules/morphemize/modules/syntax/syntax.command");
    const { SyntaxModule } =
      await import("./modules/morphemize/modules/syntax/syntax.module");
    const { SurveyCommand } = await import("./modules/survey/survey.command");
    const { SurveyModule } = await import("./modules/survey/survey.module");
    const { BackfillPronunciationsCommand } =
      await import("./modules/backfill-pronunciations/backfill-pronunciations.command");
    const { BackfillPronunciationsModule } =
      await import("./modules/backfill-pronunciations/backfill-pronunciations.module");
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
        EmbedSensesModule,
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

    expect(module.get(EmbedSensesCommand)).toBeInstanceOf(EmbedSensesCommand);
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

    vi.unstubAllEnvs();
  });
});
