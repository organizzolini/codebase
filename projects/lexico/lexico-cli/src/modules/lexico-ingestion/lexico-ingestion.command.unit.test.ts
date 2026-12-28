import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { IngestionRunService } from "../ingestion-run/ingestion-run.service";
import { LibraryCommand } from "../library/library.command";
import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "../library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command";
import { EpigraphikDatenbankClaussSlabyCommand } from "../library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command";
import { LatinLibraryCommand } from "../library/modules/latin-library/latin-library.command";
import { PerseusCommand } from "../library/modules/perseus/perseus.command";

import { LexicoIngestionCommand } from "./lexico-ingestion.command";
import { DictionaryCommand } from "./modules/dictionary/dictionary.command";
import { LexemeFrequencyService } from "./modules/lexeme-frequency/lexeme-frequency.service";
import { LiteratureCommand } from "./modules/literature/literature.command";
import { WiktionaryCommand } from "./modules/wiktionary/wiktionary.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Provider } from "@nestjs/common";
import type { Mock } from "vitest";

describe(LexicoIngestionCommand, () => {
  let command: LexicoIngestionCommand;
  let logger: BuiltTestingModule<LexicoIngestionCommand>["logger"];
  let corpusScriptorumEcclesiasticorumLatinorumCommand: DeepMocked<CorpusScriptorumEcclesiasticorumLatinorumCommand>;
  let dictionaryCommand: DeepMocked<DictionaryCommand>;
  let epigraphikDatenbankClaussSlabyCommand: DeepMocked<EpigraphikDatenbankClaussSlabyCommand>;
  let latinLibraryCommand: DeepMocked<LatinLibraryCommand>;
  let lexemeFrequencyService: DeepMocked<LexemeFrequencyService>;
  let libraryCommand: DeepMocked<LibraryCommand>;
  let literatureCommand: DeepMocked<LiteratureCommand>;
  let perseusCommand: DeepMocked<PerseusCommand>;
  let wiktionaryCommand: DeepMocked<WiktionaryCommand>;

  const createProviders = (): Provider[] => [
    IngestionRunService,
    {
      provide: CorpusScriptorumEcclesiasticorumLatinorumCommand,
      useValue: createMock<CorpusScriptorumEcclesiasticorumLatinorumCommand>(),
    },
    {
      provide: DictionaryCommand,
      useValue: createMock<DictionaryCommand>(),
    },
    {
      provide: EpigraphikDatenbankClaussSlabyCommand,
      useValue: createMock<EpigraphikDatenbankClaussSlabyCommand>(),
    },
    {
      provide: LexemeFrequencyService,
      useValue: createMock<LexemeFrequencyService>(),
    },
    {
      provide: LatinLibraryCommand,
      useValue: createMock<LatinLibraryCommand>(),
    },
    { provide: LibraryCommand, useValue: createMock<LibraryCommand>() },
    {
      provide: LiteratureCommand,
      useValue: createMock<LiteratureCommand>(),
    },
    { provide: PerseusCommand, useValue: createMock<PerseusCommand>() },
    {
      provide: WiktionaryCommand,
      useValue: createMock<WiktionaryCommand>(),
    },
  ];

  beforeAll(async () => {
    const built = await buildTestingModule(LexicoIngestionCommand, {
      providers: createProviders(),
    });

    command = built.instance;
    logger = built.logger;
    corpusScriptorumEcclesiasticorumLatinorumCommand = built.module.get(
      CorpusScriptorumEcclesiasticorumLatinorumCommand,
    );
    dictionaryCommand = built.module.get(DictionaryCommand);
    epigraphikDatenbankClaussSlabyCommand = built.module.get(
      EpigraphikDatenbankClaussSlabyCommand,
    );
    latinLibraryCommand = built.module.get(LatinLibraryCommand);
    lexemeFrequencyService = built.module.get(LexemeFrequencyService);
    libraryCommand = built.module.get(LibraryCommand);
    literatureCommand = built.module.get(LiteratureCommand);
    perseusCommand = built.module.get(PerseusCommand);
    wiktionaryCommand = built.module.get(WiktionaryCommand);
  });

  beforeEach(() => {
    libraryCommand.loadSources.mockResolvedValue([]);
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexicoIngestionCommand, {
      providers: createProviders(),
    });

    expect(instance).toBeInstanceOf(LexicoIngestionCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LexicoIngestionCommand, {
      providers: createProviders(),
    });
  });

  it("should parse all boolean options", () => {
    expect(command.parseWikipedia(undefined)).toBe(true);
    expect(command.parseWikipedia("false")).toBe(false);
    expect(command.parseWikipedia("0")).toBe(false);

    expect(command.parseDictionary(undefined)).toBe(true);
    expect(command.parseDictionary("false")).toBe(false);
    expect(command.parseDictionary("0")).toBe(false);

    expect(command.parseLibrarySources(undefined)).toBe(true);
    expect(command.parseLibrarySources("0")).toBe(false);

    expect(command.parseLibrary(undefined)).toBe(true);
    expect(command.parseLibrary("false")).toBe(false);
    expect(command.parseLibrary("0")).toBe(false);

    expect(command.parseLiterature(undefined)).toBe(true);
    expect(command.parseLiterature("0")).toBe(false);
  });

  /** The commands the library sources stage runs, in order. */
  const sourceCommands = (): { run: Mock }[] => [
    perseusCommand,
    latinLibraryCommand,
    corpusScriptorumEcclesiasticorumLatinorumCommand,
    epigraphikDatenbankClaussSlabyCommand,
  ];

  it("runs every stage in order over everything when given no flag", async () => {
    await command.run([], {});

    const stages = [
      wiktionaryCommand.run,
      dictionaryCommand.ingestAll,
      lexemeFrequencyService.refresh,
      ...sourceCommands().map(({ run }) => run),
      libraryCommand.loadSources,
      literatureCommand.run,
    ];
    const order = stages.map((stage) => stage.mock.invocationCallOrder);

    expect(order.every((calls) => calls.length === 1)).toBe(true);
    expect(order.flat()).toStrictEqual(
      order.flat().toSorted((left, right) => left - right),
    );
    expect(libraryCommand.loadSources).toHaveBeenCalledWith({ all: true });
    expect(literatureCommand.run).toHaveBeenCalledWith([], { all: true });
    expect(logger.info).toHaveBeenCalledWith(
      "🎉 Completed the full ingestion pipeline",
      undefined,
      { durationSeconds: expect.any(String) as string },
    );
  });

  it("skips only the stages turned off, and numbers the rest", async () => {
    await command.run([], { library: false, wikipedia: false });

    expect(wiktionaryCommand.run).not.toHaveBeenCalled();
    expect(libraryCommand.loadSources).not.toHaveBeenCalled();
    expect(dictionaryCommand.ingestAll).toHaveBeenCalledTimes(1);
    expect(perseusCommand.run).toHaveBeenCalledTimes(1);
    expect(literatureCommand.run).toHaveBeenCalledTimes(1);
    expect(logger.info).toHaveBeenCalledWith(
      "📖 Processing dictionary lexemes",
      undefined,
      {
        step: 1,
      },
    );
    expect(logger.info).toHaveBeenCalledWith(
      "📜 Ingesting literature texts",
      undefined,
      {
        step: 3,
      },
    );
  });

  it("runs nothing when every stage is turned off", async () => {
    await command.run([], {
      dictionary: false,
      library: false,
      librarySources: false,
      literature: false,
      wikipedia: false,
    });

    expect(wiktionaryCommand.run).not.toHaveBeenCalled();
    expect(dictionaryCommand.ingestAll).not.toHaveBeenCalled();
    expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
    expect(perseusCommand.run).not.toHaveBeenCalled();
    expect(libraryCommand.loadSources).not.toHaveBeenCalled();
    expect(literatureCommand.run).not.toHaveBeenCalled();
  });

  it("runs the later stages past a failed one, then fails naming it", async () => {
    wiktionaryCommand.run.mockRejectedValueOnce(
      new Error("HTTP 429", { cause: new Error("rate limited") }),
    );

    await expect(command.run([], {})).rejects.toThrow(
      /^Failed ingestion stages: wikipedia$/u,
    );

    expect(dictionaryCommand.ingestAll).toHaveBeenCalledTimes(1);
    expect(perseusCommand.run).toHaveBeenCalledTimes(1);
    expect(libraryCommand.loadSources).toHaveBeenCalledTimes(1);
    expect(literatureCommand.run).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      "🚧 Failed running a stage",
      expect.stringMatching(
        /HTTP 429[\s\S]+Caused by: Error: rate limited/u,
      ) as string,
      { stage: "wikipedia" },
    );
    expect(logger.info).not.toHaveBeenCalledWith(
      "🎉 Completed the full ingestion pipeline",
      expect.anything(),
      expect.anything(),
    );
  });

  it("does not refresh lemma frequencies when the dictionary stage fails", async () => {
    dictionaryCommand.ingestAll.mockRejectedValueOnce(new Error("boom"));

    await expect(command.run([], {})).rejects.toThrow(
      "Failed ingestion stages: dictionary",
    );

    expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
    expect(literatureCommand.run).toHaveBeenCalledTimes(1);
  });

  it("goes past failed sources, then fails naming every stage and source", async () => {
    perseusCommand.run.mockRejectedValueOnce(new Error("HTTP 500"));
    epigraphikDatenbankClaussSlabyCommand.run.mockRejectedValueOnce(
      new Error("HTTP 403", { cause: new Error("socket hang up") }),
    );
    libraryCommand.loadSources.mockResolvedValueOnce(["thelatinlibrary"]);
    literatureCommand.run.mockRejectedValueOnce(new Error("boom"));

    await expect(command.run([], {})).rejects.toThrow(
      "Failed ingestion stages: library-sources (perseus, epigraphik-datenbank-clauss-slaby), library (thelatinlibrary), literature",
    );

    for (const { run } of sourceCommands()) {
      expect(run).toHaveBeenCalledTimes(1);
    }

    expect(logger.error).toHaveBeenCalledWith(
      "📥 Failed downloading a library source",
      expect.stringMatching(
        /HTTP 403[\s\S]+Caused by: Error: socket hang up/u,
      ) as string,
      { source: "epigraphik-datenbank-clauss-slaby" },
    );
  });
});
