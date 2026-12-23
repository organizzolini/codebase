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
      fullPath: "/tmp/ovid/metamorphoses.md",
      pathParts: ["ovid"],
      provider: "perseus",
      textSlug: "metamorphoses",
      title: "Metamorphoses",
    },
    {
      authorSlug: "vergil",
      fullPath: "/tmp/vergil/aeneid.md",
      pathParts: ["vergil"],
      provider: "thelatinlibrary",
      textSlug: "aeneid",
      title: "Aeneid",
    },
    {
      authorSlug: "vergil",
      fullPath: "/tmp/vergil/aeneid-alt.md",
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

  it("should get text choices filtered by provider only", async () => {
    literatureService.scanLibrary.mockResolvedValue(library);

    const getTextChoices = (
      command as unknown as {
        getTextChoices: (
          provider?: string,
          authorSlug?: string,
        ) => Promise<{ title: string; value: string }[]>;
      }
    ).getTextChoices.bind(command);

    const choices = await getTextChoices("thelatinlibrary", undefined);

    expect(choices).toStrictEqual([
      { title: "vergil/vergil/aeneid", value: "vergil/vergil/aeneid" },
    ]);
  });

  it("should get text choices filtered by author only", async () => {
    literatureService.scanLibrary.mockResolvedValue(library);

    const getTextChoices = (
      command as unknown as {
        getTextChoices: (
          provider?: string,
          authorSlug?: string,
        ) => Promise<{ title: string; value: string }[]>;
      }
    ).getTextChoices.bind(command);

    const choices = await getTextChoices(undefined, "ovid");

    expect(choices).toStrictEqual([
      { title: "ovid/ovid/metamorphoses", value: "ovid/ovid/metamorphoses" },
    ]);
  });

  it("should select texts with only text filter", () => {
    const selectTextsToIngest = (
      command as unknown as {
        selectTextsToIngest: (args: {
          author: string | undefined;
          library: LibraryEntry[];
          provider: string | undefined;
          text: string | undefined;
        }) => LibraryEntry[];
      }
    ).selectTextsToIngest.bind(command);

    const selected = selectTextsToIngest({
      author: undefined,
      library,
      provider: undefined,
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
        fullPath: "/tmp/vergil/aeneid-unknown.md",
        pathParts: ["vergil"],
        provider: "unknown-provider",
        textSlug: "aeneid",
        title: "Aeneid",
      },
      {
        authorSlug: "vergil",
        fullPath: "/tmp/vergil/aeneid-perseus.md",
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
        fullPath: "/tmp/vergil/aeneid-perseus.md",
        pathParts: ["vergil"],
        provider: "perseus",
        textSlug: "aeneid",
        title: "Aeneid",
      },
      {
        authorSlug: "vergil",
        fullPath: "/tmp/vergil/aeneid-ttl.md",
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
      "📚 Missing texts in the data/library directory",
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

    /** The markdown files of every text handed to ingestion. */
    function ingestedPaths(): string[] {
      return literatureService.ingestAllAuthors.mock.calls.flatMap(([texts]) =>
        texts.map((text) => text.fullPath),
      );
    }

    it("ingests only the text named by --provider, --author and --text without prompting", async () => {
      await runLiterature(
        "--provider=perseus",
        "--author=vergil",
        "--text=vergil/vergil/aeneid",
      );

      expect(ingestedPaths()).toStrictEqual(["/tmp/vergil/aeneid-alt.md"]);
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

    it("ingests every text without prompting when standard input is not a terminal", async () => {
      await runLiterature();

      expect(ingestedPaths()).toStrictEqual([
        "/tmp/ovid/metamorphoses.md",
        "/tmp/vergil/aeneid-alt.md",
      ]);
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
      expect(ingestedPaths()).toStrictEqual(["/tmp/ovid/metamorphoses.md"]);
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
