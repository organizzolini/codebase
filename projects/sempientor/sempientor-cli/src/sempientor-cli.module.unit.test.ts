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

  it("imports the database, core, ingest, backfill, morphemize, embed-senses, retrieval-quality and induce modules", async () => {
    const { SempientorCliModule } = await import("./sempientor-cli.module");
    const { BackfillPronunciationsModule } =
      await import("./modules/backfill-pronunciations/backfill-pronunciations.module");
    const { IngestModule } = await import("./modules/ingest/ingest.module");
    const { InduceModule } = await import("./modules/induce/induce.module");
    const { MorphemizeModule } =
      await import("./modules/morphemize/morphemize.module");
    const { EmbedSensesModule } =
      await import("./modules/embed-senses/embed-senses.module");
    const { RetrievalQualityModule } =
      await import("./modules/retrieval-quality/retrieval-quality.module");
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
        MorphemizeModule,
        EmbedSensesModule,
        RetrievalQualityModule,
        InduceModule,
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
        EmbedSensesModule,
        RetrievalQualityModule,
        InduceModule,
      ],
    }).compile();

    expect(module.get(EmbedSensesCommand)).toBeInstanceOf(EmbedSensesCommand);
    expect(module.get(InduceCommand)).toBeInstanceOf(InduceCommand);
    expect(module.get(RetrievalQualityCommand)).toBeInstanceOf(
      RetrievalQualityCommand,
    );

    vi.unstubAllEnvs();
  });
});
