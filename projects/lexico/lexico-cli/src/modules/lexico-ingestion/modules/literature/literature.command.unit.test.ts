import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { expectLoggerContext } from "@codebase/observability/testing";
import { promptsMock } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  resetCommandTestHarness,
  runCommandLine,
} from "../../../../../testing/command-harness";
import { mockStandardInputTerminal } from "../../../../../testing/mocks";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { IngestionOptionsService } from "../ingestion-options/ingestion-options.service";
import { LexemeFrequencyService } from "../lexeme-frequency/lexeme-frequency.service";

import { LiteratureCommand } from "./literature.command";
import { LiteratureService } from "./literature.service";
import { LiteratureAuthorEraService } from "./modules/literature-author-era/literature-author-era.service";
import { LiteratureWordLinkingService } from "./modules/literature-word-linking/literature-word-linking.service";

import type { LibraryEntry, RelinkSummary } from "./literature.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Provider } from "@nestjs/common";

describe(LiteratureCommand, () => {
  let command: LiteratureCommand;
  let logger: BuiltTestingModule<LiteratureCommand>["logger"];

  const library: LibraryEntry[] = [
    {
      authorSlug: "ovid",
      path: "metamorphoses",
      pathParts: ["ovid"],
      provider: "perseus",
      textSlug: "metamorphoses",
      title: "Metamorphoses",
    },
    {
      authorSlug: "vergil",
      path: "aeneid",
      pathParts: ["vergil"],
      provider: "thelatinlibrary",
      textSlug: "aeneid",
      title: "Aeneid",
    },
    {
      authorSlug: "vergil",
      path: "aeneid-alt",
      pathParts: ["vergil"],
      provider: "perseus",
      textSlug: "aeneid",
      title: "Aeneid",
    },
  ];

  const literatureService = {
    ingestAllAuthors: vi.fn<(texts: LibraryEntry[]) => Promise<void>>(),
    scanLibrary: vi.fn<() => Promise<LibraryEntry[]>>(),
  };

  const authorEraService = {
    dateAuthors: vi.fn<() => Promise<void>>(),
  };

  const wordLinkingService = {
    relinkTokens: vi.fn<() => Promise<RelinkSummary>>(),
  };

  const lexemeFrequencyService = {
    refresh: vi.fn<() => Promise<void>>(),
  };

  const createProviders = (): Provider[] => [
    IngestionRunService,
    { provide: LexemeFrequencyService, useValue: lexemeFrequencyService },
    { provide: LiteratureAuthorEraService, useValue: authorEraService },
    { provide: LiteratureWordLinkingService, useValue: wordLinkingService },
    {
      provide: LiteratureService,
      useValue: literatureService,
    },
  ];

  beforeAll(async () => {
    const built = await buildTestingModule(LiteratureCommand, {
      providers: [...createProviders(), IngestionOptionsService],
    });

    command = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    resetCommandTestHarness({ unstubGlobals: false });
    promptsMock.mockResolvedValue({ provider: "ALL" });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LiteratureCommand, {
      providers: [...createProviders(), IngestionOptionsService],
    });

    expect(instance).toBeInstanceOf(LiteratureCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LiteratureCommand, {
      providers: [...createProviders(), IngestionOptionsService],
    });
  });

  it.each([
    ["thelatinlibrary", undefined, "vergil/vergil/aeneid"],
    [undefined, "ovid", "ovid/ovid/metamorphoses"],
  ])(
    "should get text choices filtered by provider %s and author %s",
    (provider, author, text) => {
      const choices = (
        command as unknown as {
          getTextChoices: (
            entries: LibraryEntry[],
            providerName?: string,
            authorSlug?: string,
          ) => { title: string; value: string }[];
        }
      ).getTextChoices(library, provider, author);

      expect(choices).toStrictEqual([{ title: text, value: text }]);
    },
  );

  it("should select texts with only text filter", () => {
    const selectTextsToIngest = (
      command as unknown as {
        selectTextsToIngest: (args: {
          author: string | undefined;
          library: LibraryEntry[];
          provider: string | undefined;
          range: object;
          text: string | undefined;
        }) => LibraryEntry[];
      }
    ).selectTextsToIngest.bind(command);

    const selected = selectTextsToIngest({
      author: undefined,
      library,
      provider: undefined,
      range: {},
      text: "vergil/vergil/aeneid",
    });

    expect(selected).toHaveLength(1);
    expect(selected[0]?.textSlug).toBe("aeneid");
  });

  it("should prioritize known providers when deduplicating texts", () => {
    const deduplicateByProvider = (
      command as unknown as {
        deduplicateByProvider: (texts: LibraryEntry[]) => LibraryEntry[];
      }
    ).deduplicateByProvider.bind(command);

    const result = deduplicateByProvider([
      {
        authorSlug: "vergil",
        path: "aeneid-unknown",
        pathParts: ["vergil"],
        provider: "unknown-provider",
        textSlug: "aeneid",
        title: "Aeneid",
      },
      {
        authorSlug: "vergil",
        path: "aeneid-perseus",
        pathParts: ["vergil"],
        provider: "perseus",
        textSlug: "aeneid",
        title: "Aeneid",
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]?.provider).toBe("perseus");
  });

  it("should keep existing known provider when new provider has lower priority", () => {
    const deduplicateByProvider = (
      command as unknown as {
        deduplicateByProvider: (texts: LibraryEntry[]) => LibraryEntry[];
      }
    ).deduplicateByProvider.bind(command);

    const result = deduplicateByProvider([
      {
        authorSlug: "vergil",
        path: "aeneid-perseus",
        pathParts: ["vergil"],
        provider: "perseus",
        textSlug: "aeneid",
        title: "Aeneid",
      },
      {
        authorSlug: "vergil",
        path: "aeneid-ttl",
        pathParts: ["vergil"],
        provider: "thelatinlibrary",
        textSlug: "aeneid",
        title: "Aeneid",
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0]?.provider).toBe("perseus");
  });

  it("should stop early when library is empty", async () => {
    literatureService.scanLibrary.mockResolvedValue([]);

    await command.run([], {});

    expect(logger.warn).toHaveBeenCalledWith(
      "📚 Missing texts in the library_texts table",
    );
    expect(literatureService.ingestAllAuthors).not.toHaveBeenCalled();
    expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
  });

  describe("command line", () => {
    const setStandardInputTerminal = mockStandardInputTerminal();

    beforeEach(() => {
      promptsMock.mockReset();
      literatureService.scanLibrary.mockResolvedValue(library);
      literatureService.ingestAllAuthors.mockResolvedValue(undefined);
      setStandardInputTerminal(false);
    });

    /** Runs `literature` with `flags` exactly as the CLI would. */
    async function runLiterature(...flags: string[]): Promise<void> {
      await runCommandLine({
        argv: ["literature", ...flags],
        providers: [
          IngestionOptionsService,
          IngestionRunService,
          LiteratureCommand,
          { provide: LoggerService, useValue: createMock<LoggerService>() },
          { provide: LiteratureService, useValue: literatureService },
          { provide: LexemeFrequencyService, useValue: lexemeFrequencyService },
          { provide: LiteratureAuthorEraService, useValue: authorEraService },
          {
            provide: LiteratureWordLinkingService,
            useValue: wordLinkingService,
          },
        ],
      });
    }

    /** The path of every text handed to ingestion. */
    function ingestedPaths(): string[] {
      return literatureService.ingestAllAuthors.mock.calls.flatMap(([texts]) =>
        texts.map((text) => text.path),
      );
    }

    it("ingests everything under --all in a terminal without prompting", async () => {
      await runLiterature();
      const everything = ingestedPaths();
      literatureService.ingestAllAuthors.mockClear();
      setStandardInputTerminal(true);

      await runLiterature("--all");

      expect(promptsMock).not.toHaveBeenCalled();
      expect(everything).not.toStrictEqual([]);
      expect(ingestedPaths()).toStrictEqual(everything);
    });

    it("ingests only the text named by --provider, --author and --text without prompting", async () => {
      await runLiterature(
        "--provider=perseus",
        "--author=vergil",
        "--text=vergil/vergil/aeneid",
      );

      expect(ingestedPaths()).toStrictEqual(["aeneid-alt"]);
      expect(promptsMock).not.toHaveBeenCalled();
    });

    it("only relinks the words of the ingested texts under --relink", async () => {
      wordLinkingService.relinkTokens.mockResolvedValue({
        linkedTypes: 2,
        unlinkedTypes: 3,
      });

      await runLiterature("--relink");

      expect(wordLinkingService.relinkTokens).toHaveBeenCalledExactlyOnceWith();
      expect(literatureService.ingestAllAuthors).not.toHaveBeenCalled();
      expect(promptsMock).not.toHaveBeenCalled();
      expect(lexemeFrequencyService.refresh).toHaveBeenCalledExactlyOnceWith();
      expect(wordLinkingService.relinkTokens).toHaveBeenCalledBefore(
        lexemeFrequencyService.refresh,
      );
    });

    it("refreshes the lemma frequencies once, after linking and dating", async () => {
      await runLiterature();

      expect(lexemeFrequencyService.refresh).toHaveBeenCalledExactlyOnceWith();
      expect(literatureService.ingestAllAuthors).toHaveBeenCalledBefore(
        lexemeFrequencyService.refresh,
      );
      expect(authorEraService.dateAuthors).toHaveBeenCalledBefore(
        lexemeFrequencyService.refresh,
      );
    });

    it("does not refresh the lemma frequencies when ingestion fails", async () => {
      literatureService.ingestAllAuthors.mockRejectedValueOnce(
        new Error("connection lost"),
      );

      await expect(runLiterature()).rejects.toThrow("connection lost");

      expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
    });

    it("fails when the lemma frequencies cannot be refreshed", async () => {
      lexemeFrequencyService.refresh.mockRejectedValueOnce(
        new Error("lock timeout"),
      );

      await expect(runLiterature()).rejects.toThrow("lock timeout");
    });

    it("does not refresh the lemma frequencies when --relink fails", async () => {
      wordLinkingService.relinkTokens.mockRejectedValueOnce(
        new Error("connection lost"),
      );

      await expect(runLiterature("--relink")).rejects.toThrow(
        "connection lost",
      );

      expect(lexemeFrequencyService.refresh).not.toHaveBeenCalled();
    });

    it("dates the authors once their texts are ingested", async () => {
      await runLiterature();

      expect(authorEraService.dateAuthors).toHaveBeenCalledExactlyOnceWith();
    });

    it("builds no choices without a terminal and without a filter", async () => {
      const listTexts = vi.spyOn(
        LiteratureCommand.prototype as unknown as {
          getTextChoices: () => unknown;
        },
        "getTextChoices",
      );

      await runLiterature();

      expect(listTexts).not.toHaveBeenCalled();
    });

    it("ingests every text without prompting when standard input is not a terminal", async () => {
      await runLiterature();

      expect(ingestedPaths()).toStrictEqual(["metamorphoses", "aeneid-alt"]);
      expect(promptsMock).not.toHaveBeenCalled();
    });

    it("prompts for the provider, author and text a terminal run leaves out", async () => {
      setStandardInputTerminal(true);
      promptsMock
        .mockResolvedValueOnce({ choice: "perseus" })
        .mockResolvedValueOnce({ choice: "ovid" })
        .mockResolvedValueOnce({ choice: "ovid/ovid/metamorphoses" });

      await runLiterature();

      expect(promptsMock).toHaveBeenCalledTimes(3);
      expect(ingestedPaths()).toStrictEqual(["metamorphoses"]);
    });

    it("rejects an --author missing from the given provider", async () => {
      await expect(
        runLiterature("--provider=thelatinlibrary", "--author=ovid"),
      ).rejects.toThrow('Author "ovid" not found in the dataset.');

      expect(ingestedPaths()).toStrictEqual([]);
    });

    it("rejects a --text missing from the dataset", async () => {
      await expect(runLiterature("--text=missing/text")).rejects.toThrow(
        'Text "missing/text" not found in the dataset.',
      );

      expect(ingestedPaths()).toStrictEqual([]);
    });

    it("fails instead of ingesting when a prompt is cancelled", async () => {
      setStandardInputTerminal(true);
      promptsMock.mockResolvedValueOnce({});

      await expect(runLiterature()).rejects.toThrow(
        "Prompt cancelled: Select the provider",
      );

      expect(ingestedPaths()).toStrictEqual([]);
    });
  });
});
