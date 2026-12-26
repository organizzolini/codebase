import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { promptsMock } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { mockStandardInputTerminal } from "../../../testing/mocks";
import { IngestionRunService } from "../ingestion-run/ingestion-run.service";
import { LibraryCommand } from "../library/library.command";
import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "../library/modules/corpus-scriptorum-ecclesiasticorum-latinorum/corpus-scriptorum-ecclesiasticorum-latinorum.command";
import { EpigraphikDatenbankClaussSlabyCommand } from "../library/modules/epigraphik-datenbank-clauss-slaby/epigraphik-datenbank-clauss-slaby.command";
import { LatinLibraryCommand } from "../library/modules/latin-library/latin-library.command";
import { PerseusCommand } from "../library/modules/perseus/perseus.command";

import { LexicoIngestionCommand } from "./lexico-ingestion.command";
import { DictionaryCommand } from "./modules/dictionary/dictionary.command";
import { IngestionOptionsService } from "./modules/ingestion-options/ingestion-options.service";
import { LexemeFrequencyService } from "./modules/lexeme-frequency/lexeme-frequency.service";
import { LiteratureCommand } from "./modules/literature/literature.command";
import { WiktionaryCommand } from "./modules/wiktionary/wiktionary.command";

import type { LexicoIngestionCommandOptions } from "./lexico-ingestion.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Provider } from "@nestjs/common";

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

  const setStandardInputTerminal = mockStandardInputTerminal();

  const createProviders = (): Provider[] => [
    IngestionOptionsService,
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
    promptsMock.mockResolvedValue({ value: true });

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
    promptsMock.mockResolvedValue({ value: true });
    setStandardInputTerminal(true);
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

  it("should return provided prompt option values without prompting", async () => {
    const result = await (
      command as unknown as {
        promptOption: (
          currentValue: boolean | undefined,
          message: string,
          name: string,
        ) => Promise<boolean>;
      }
    ).promptOption(true, "message", "name");

    expect(result).toBe(true);
    expect(promptsMock).not.toHaveBeenCalled();
  });

  it("should prompt when option value is missing", async () => {
    promptsMock.mockResolvedValue({ wikipedia: false });

    const result = await (
      command as unknown as {
        promptOption: (
          currentValue: boolean | undefined,
          message: string,
          name: string,
        ) => Promise<boolean>;
      }
    ).promptOption(undefined, "Run wikipedia?", "wikipedia");

    expect(result).toBe(false);
    expect(promptsMock).toHaveBeenCalledTimes(1);
  });

  it("should run selected stages in order", async () => {
    const options: LexicoIngestionCommandOptions = {
      dictionary: true,
      library: true,
      librarySources: true,
      literature: true,
      wikipedia: true,
    };

    const promptForMissingOptionsSpy = vi
      .spyOn(
        command as unknown as {
          promptForMissingOptions: (
            optionsToPrompt: LexicoIngestionCommandOptions,
          ) => Promise<void>;
        },
        "promptForMissingOptions",
      )
      .mockResolvedValue(undefined);

    await command.run([], options);

    expect(promptForMissingOptionsSpy).toHaveBeenCalledWith(options);
    expect(wiktionaryCommand.run).toHaveBeenCalledTimes(1);
    expect(dictionaryCommand.ingestAll).toHaveBeenCalledTimes(1);
    expect(lexemeFrequencyService.refresh).toHaveBeenCalledExactlyOnceWith();
    expect(dictionaryCommand.ingestAll).toHaveBeenCalledBefore(
      lexemeFrequencyService.refresh,
    );
    expect(perseusCommand.run).toHaveBeenCalledTimes(1);
    expect(latinLibraryCommand.run).toHaveBeenCalledTimes(1);
    expect(
      corpusScriptorumEcclesiasticorumLatinorumCommand.run,
    ).toHaveBeenCalledTimes(1);
    expect(epigraphikDatenbankClaussSlabyCommand.run).toHaveBeenCalledTimes(1);
    expect(libraryCommand.loadSources).toHaveBeenCalledWith({});
    expect(literatureCommand.run).toHaveBeenCalledWith([], {});

    const completionCall = logger.info.mock.calls.find(
      (call) => call[0] === "🎉 Completed the full ingestion pipeline",
    ) as [string, undefined, { durationSeconds: string }] | undefined;

    expect(completionCall).toBeDefined();
    expect(typeof completionCall?.[2].durationSeconds).toBe("string");
  });

  it("does not refresh lemma frequencies when the dictionary stage fails", async () => {
    dictionaryCommand.ingestAll.mockRejectedValueOnce(new Error("boom"));

    await expect(
      command.run([], {
        dictionary: true,
        library: false,
        librarySources: false,
        literature: false,
        wikipedia: false,
      }),
    ).rejects.toThrow("boom");

    expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
  });

  it("runs literature past a source that fails to load, then fails naming each", async () => {
    perseusCommand.run.mockRejectedValueOnce(new Error("HTTP 500"));
    libraryCommand.loadSources.mockResolvedValueOnce(["thelatinlibrary"]);

    await expect(
      command.run([], {
        dictionary: false,
        library: true,
        librarySources: true,
        literature: true,
        wikipedia: false,
      }),
    ).rejects.toThrow(
      "Failed downloading the library sources: perseus; failed loading the library sources: thelatinlibrary",
    );

    expect(literatureCommand.run).toHaveBeenCalledWith([], {});
  });

  it("runs the other sources and stages past a failed source, then fails naming each", async () => {
    perseusCommand.run.mockRejectedValueOnce(new Error("HTTP 500"));
    epigraphikDatenbankClaussSlabyCommand.run.mockRejectedValueOnce(
      new Error("HTTP 403", { cause: new Error("socket hang up") }),
    );

    await expect(
      command.run([], {
        dictionary: false,
        library: true,
        librarySources: true,
        literature: true,
        wikipedia: false,
      }),
    ).rejects.toThrow(
      "Failed downloading the library sources: perseus, epigraphik-datenbank-clauss-slaby",
    );

    expect(latinLibraryCommand.run).toHaveBeenCalledTimes(1);
    expect(
      corpusScriptorumEcclesiasticorumLatinorumCommand.run,
    ).toHaveBeenCalledTimes(1);
    expect(libraryCommand.loadSources).toHaveBeenCalledWith({});
    expect(literatureCommand.run).toHaveBeenCalledWith([], {});
    expect(logger.error).toHaveBeenCalledWith(
      "📥 Failed downloading a library source",
      expect.stringMatching(
        /HTTP 403[\s\S]+Caused by: Error: socket hang up/u,
      ) as string,
      { source: "epigraphik-datenbank-clauss-slaby" },
    );
  });

  it("should skip disabled stages", async () => {
    const options: LexicoIngestionCommandOptions = {
      dictionary: false,
      library: false,
      librarySources: false,
      literature: false,
      wikipedia: false,
    };

    const promptForMissingOptionsSpy = vi
      .spyOn(
        command as unknown as {
          promptForMissingOptions: (
            optionsToPrompt: LexicoIngestionCommandOptions,
          ) => Promise<void>;
        },
        "promptForMissingOptions",
      )
      .mockResolvedValue(undefined);

    await command.run([], options);

    expect(promptForMissingOptionsSpy).toHaveBeenCalledWith(options);
    expect(wiktionaryCommand.run).not.toHaveBeenCalled();
    expect(dictionaryCommand.ingestAll).not.toHaveBeenCalled();
    expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
    expect(perseusCommand.run).not.toHaveBeenCalled();
    expect(libraryCommand.loadSources).not.toHaveBeenCalled();
    expect(literatureCommand.run).not.toHaveBeenCalled();
  });

  it("should prompt for missing options and run only prompted stages", async () => {
    vi.restoreAllMocks();
    promptsMock.mockResolvedValue({
      dictionary: false,
      library: false,
      librarySources: true,
      literature: true,
      wikipedia: false,
    });

    await command.run([], {});

    expect(promptsMock).toHaveBeenCalledTimes(5);
    expect(wiktionaryCommand.run).not.toHaveBeenCalled();
    expect(dictionaryCommand.ingestAll).not.toHaveBeenCalled();
    expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
    expect(perseusCommand.run).toHaveBeenCalledTimes(1);
    expect(latinLibraryCommand.run).toHaveBeenCalledTimes(1);
    expect(
      corpusScriptorumEcclesiasticorumLatinorumCommand.run,
    ).toHaveBeenCalledTimes(1);
    expect(epigraphikDatenbankClaussSlabyCommand.run).toHaveBeenCalledTimes(1);
    expect(libraryCommand.loadSources).not.toHaveBeenCalled();
    expect(literatureCommand.run).toHaveBeenCalledWith([], {});
  });

  it("fails without a terminal, naming the flags left out, before any stage", async () => {
    setStandardInputTerminal(false);

    await expect(
      command.run([], { dictionary: true, literature: true }),
    ).rejects.toThrow(
      "No terminal to ask on: pass --wikipedia, --library-sources, --library",
    );

    expect(promptsMock).not.toHaveBeenCalled();
    expect(dictionaryCommand.ingestAll).not.toHaveBeenCalled();
    expect(literatureCommand.run).not.toHaveBeenCalled();
  });

  it("runs without a terminal when every stage flag is given", async () => {
    setStandardInputTerminal(false);

    await command.run([], {
      dictionary: false,
      library: false,
      librarySources: false,
      literature: true,
      wikipedia: false,
    });

    expect(literatureCommand.run).toHaveBeenCalledExactlyOnceWith([], {});
  });

  it("should run only library sources stage helper", async () => {
    await (
      command as unknown as {
        runLibrarySourcesStage: () => Promise<void>;
      }
    ).runLibrarySourcesStage();

    expect(perseusCommand.run).toHaveBeenCalledTimes(1);
    expect(latinLibraryCommand.run).toHaveBeenCalledTimes(1);
    expect(
      corpusScriptorumEcclesiasticorumLatinorumCommand.run,
    ).toHaveBeenCalledTimes(1);
    expect(epigraphikDatenbankClaussSlabyCommand.run).toHaveBeenCalledTimes(1);
  });
});
