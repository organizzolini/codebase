import { existsSync, mkdirSync } from "node:fs";
import { appendFile } from "node:fs/promises";
import path from "node:path";

import { createMock, type DeepMocked } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { LoggerService } from "@codebase/observability";
import { expectLoggerContext } from "@codebase/observability/testing";
import { createTemporaryDirectory, promptsMock } from "@codebase/testing";
import {
  buildTestingModule,
  mockErrorLogEntries,
} from "@codebase/testing/nestjs";

import {
  resetCommandTestHarness,
  runCommandLine,
} from "../../../testing/command-harness";
import { mockStandardInputTerminal } from "../../../testing/mocks";
import { IngestionOptionsService } from "../lexico-ingestion/modules/ingestion-options/ingestion-options.service";

import { LibraryCommand } from "./library.command";
import { LIBRARY_PROVIDERS_TOKEN } from "./library.constants";
import { LibraryTextsService } from "./modules/library-texts/library-texts.service";

import type { LibrarySourceProvider, LoadedLibrary } from "./library.types";
import type { LibraryTextKey } from "./modules/library-texts/library-texts.types";
import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Provider } from "@nestjs/common";

function createProviders(): LibrarySourceProvider[] {
  return ["perseus", "thelatinlibrary"].map((name) => ({
    ingest: vi.fn<LibrarySourceProvider["ingest"]>(
      async () => await Promise.resolve([]),
    ),
    name,
  }));
}

const appendFileMock = vi.mocked(appendFile);
vi.mock("node:fs/promises", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

const KEYS: LibraryTextKey[] = [
  { author: "vergil", path: "epic/aeneid", source: "perseus" },
  { author: "vergil", path: "minor/culex", source: "perseus" },
  { author: "cicero", path: "oratory/de-oratore", source: "perseus" },
  { author: "vergil", path: "eclogues", source: "thelatinlibrary" },
];

describe(LibraryCommand, () => {
  const libraryTexts = createMock<LibraryTextsService>();
  let command: LibraryCommand;
  let logger: BuiltTestingModule<LibraryCommand>["logger"];
  let providerPerseus: LibrarySourceProvider;
  let providers: LibrarySourceProvider[];

  const createModuleProviders = (): Provider[] => [
    {
      provide: LIBRARY_PROVIDERS_TOKEN,
      useValue: providers,
    },
    { provide: LibraryTextsService, useValue: libraryTexts },
  ];

  beforeAll(async () => {
    providers = createProviders();
    const perseusProvider = providers.find(
      (provider) => provider.name === "perseus",
    );
    if (!perseusProvider) {
      throw new Error("Expected perseus provider");
    }

    providerPerseus = perseusProvider;

    const built = await buildTestingModule(LibraryCommand, {
      providers: [...createModuleProviders(), IngestionOptionsService],
    });

    command = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    resetCommandTestHarness({ unstubGlobals: false });
    libraryTexts.coversSource.mockReturnValue(true);
    libraryTexts.listPaths.mockImplementation(
      async (source) =>
        await Promise.resolve(
          KEYS.filter((key) => source === undefined || key.source === source),
        ),
    );
    appendFileMock.mockResolvedValue(undefined);
    promptsMock.mockResolvedValue({ provider: "ALL" });

    mockErrorLogEntries(logger);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LibraryCommand, {
      providers: [...createModuleProviders(), IngestionOptionsService],
    });

    expect(instance).toBeInstanceOf(LibraryCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LibraryCommand, {
      providers: [...createModuleProviders(), IngestionOptionsService],
    });
  });

  it("should build ingest parameters with filtering", () => {
    const result = (
      command as unknown as {
        buildIngestParameters: (
          author: string | undefined,
          providerName: string | undefined,
          text: string | undefined,
        ) => {
          filteredProviders: LibrarySourceProvider[];
          ingestOptions: { author?: string; text?: string };
        };
      }
    ).buildIngestParameters("vergil", "perseus", "vergil/aeneid");

    expect(result.filteredProviders).toHaveLength(1);
    expect(result.filteredProviders[0]?.name).toBe("perseus");
    expect(result.ingestOptions).toStrictEqual({
      author: "vergil",
      text: "vergil/aeneid",
    });
  });

  it("should build ingest parameters without optional filters", () => {
    const result = (
      command as unknown as {
        buildIngestParameters: (
          author: string | undefined,
          providerName: string | undefined,
          text: string | undefined,
        ) => {
          filteredProviders: LibrarySourceProvider[];
          ingestOptions: { author?: string; text?: string };
        };
      }
    ).buildIngestParameters(undefined, undefined, undefined);

    expect(result.filteredProviders).toHaveLength(2);
    expect(result.ingestOptions).toStrictEqual({});
  });

  it("should build provider choices sorted by provider name", () => {
    const choices = (
      command as unknown as {
        getProviderChoices: () => { title: string; value: string }[];
      }
    ).getProviderChoices();

    expect(choices).toStrictEqual([
      { title: "perseus", value: "perseus" },
      { title: "thelatinlibrary", value: "thelatinlibrary" },
    ]);
  });

  it.each([
    ["perseus", ["cicero", "vergil"]],
    [undefined, ["cicero", "vergil"]],
  ])(
    "should derive unique sorted author choices of %s",
    async (provider, authors) => {
      const choices = await (
        command as unknown as {
          getAuthorChoices: (
            provider?: string,
          ) => Promise<{ title: string; value: string }[]>;
        }
      ).getAuthorChoices(provider);

      expect(choices).toStrictEqual(
        authors.map((author) => ({ title: author, value: author })),
      );
    },
  );

  it.each([
    ["perseus", "vergil", ["vergil/epic/aeneid", "vergil/minor/culex"]],
    [
      undefined,
      undefined,
      [
        "cicero/oratory/de-oratore",
        "vergil/eclogues",
        "vergil/epic/aeneid",
        "vergil/minor/culex",
      ],
    ],
  ])(
    "should derive text choices of %s and %s",
    async (provider, author, texts) => {
      const choices = await (
        command as unknown as {
          getTextChoices: (
            provider?: string,
            authorSlug?: string,
          ) => Promise<{ title: string; value: string }[]>;
        }
      ).getTextChoices(provider, author);

      expect(choices).toStrictEqual(
        texts.map((text) => ({ title: text, value: text })),
      );
    },
  );

  /** Loads and stores one source, as `run` does for each. */
  async function processProvider(
    provider: LibrarySourceProvider,
    ingestOptions: { author?: string; text?: string } = {},
  ): Promise<void> {
    await (
      command as unknown as {
        processProvider: (args: Record<string, unknown>) => Promise<void>;
      }
    ).processProvider({
      current: 1,
      ingestOptions,
      provider,
      range: {},
      total: 2,
    });
  }

  it("should store what a provider loaded and log completion", async () => {
    await processProvider(providerPerseus, { author: "vergil" });

    const empty: LoadedLibrary = {
      kept: new Set(),
      texts: new Map(),
      unreadable: new Set(),
    };

    expect(providerPerseus.ingest).toHaveBeenCalledWith(empty, {
      author: "vergil",
    });
    expect(libraryTexts.replace).toHaveBeenCalledWith({
      ...empty,
      options: { author: "vergil" },
      range: {},
      source: "perseus",
    });
    expect(logger.info).toHaveBeenCalledWith(
      "🏛️ Completed ingestion for provider",
      undefined,
      { current: 1, percent: 50, providerName: "perseus", total: 2 },
    );
  });

  it("should stop the run when a save fails", async () => {
    libraryTexts.replace.mockRejectedValueOnce(new Error("save failed"));

    await expect(processProvider(providerPerseus)).rejects.toThrow(
      "save failed",
    );
  });

  it.each([
    ["an error", new Error("provider failed"), "provider failed"],
    [
      "an error without a stack",
      Object.assign(new Error("message fallback"), { stack: "" }),
      "message fallback",
    ],
    ["a string", "provider failed", "provider failed"],
  ])(
    "should store nothing and log %s a provider fails with",
    async (_name, error, line) => {
      await processProvider({
        ingest: vi
          .fn<LibrarySourceProvider["ingest"]>()
          .mockRejectedValue(error),
        name: "failing",
      });

      expect(libraryTexts.replace).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledTimes(1);
      expect(appendFileMock).toHaveBeenCalledWith(
        expect.any(String),
        expect.stringContaining(line),
      );
    },
  );

  it("should run with parsed options and process filtered providers", async () => {
    vi.spyOn(
      command as unknown as {
        parseIngestOptions: (options: {
          author?: null | string;
          provider?: null | string;
          text?: null | string;
        }) => Promise<{
          author: string | undefined;
          providerName: string | undefined;
          text: string | undefined;
        }>;
      },
      "parseIngestOptions",
    ).mockResolvedValue({
      author: "vergil",
      providerName: "perseus",
      text: undefined,
    });

    const processProviderSpy = vi
      .spyOn(
        command as unknown as {
          processProvider: (args: {
            current: number;
            ingestOptions: { author?: string; text?: string };
            provider: LibrarySourceProvider;
            total: number;
          }) => Promise<void>;
        },
        "processProvider",
      )
      .mockResolvedValue(undefined);

    await command.run([], {});

    expect(processProviderSpy).toHaveBeenCalledTimes(1);
    expect(processProviderSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        current: 1,
        total: 1,
      }),
    );
  });

  it("should skip the sources a range does not cover", async () => {
    const processProviderSpy = vi
      .spyOn(
        command as unknown as { processProvider: () => Promise<void> },
        "processProvider",
      )
      .mockResolvedValue(undefined);
    libraryTexts.coversSource.mockImplementation((name) => name === "perseus");

    await command.run([], { end: "perseus/z", start: "perseus/a" });

    expect(processProviderSpy).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({
        range: { end: "perseus/z", start: "perseus/a" },
      }),
    );
  });

  it("creates output directory when missing", () => {
    const previousWorkingDirectory = process.cwd();
    const temporaryDirectory = createTemporaryDirectory("library-command");

    try {
      process.chdir(temporaryDirectory);

      const logger: DeepMocked<LoggerService> = createMock<LoggerService>();
      const command = new LibraryCommand(
        logger,
        [],
        new IngestionOptionsService(),
        libraryTexts,
      );

      expect(command).toBeDefined();
      expect(existsSync(path.join(temporaryDirectory, "output"))).toBe(true);
    } finally {
      process.chdir(previousWorkingDirectory);
    }
  });

  it("initializes when output directory already exists", () => {
    const previousWorkingDirectory = process.cwd();
    const temporaryDirectory = createTemporaryDirectory("library-command");
    const outputDirectory = path.join(temporaryDirectory, "output");

    try {
      mkdirSync(outputDirectory, { recursive: true });
      process.chdir(temporaryDirectory);

      const logger: DeepMocked<LoggerService> = createMock<LoggerService>();
      const command = new LibraryCommand(
        logger,
        [],
        new IngestionOptionsService(),
        libraryTexts,
      );

      expect(command).toBeDefined();
      expect(existsSync(outputDirectory)).toBe(true);
    } finally {
      process.chdir(previousWorkingDirectory);
    }
  });

  describe("command line", () => {
    const setStandardInputTerminal = mockStandardInputTerminal();

    beforeEach(() => {
      promptsMock.mockReset();
      libraryTexts.coversSource.mockReturnValue(true);
      libraryTexts.listPaths.mockResolvedValue([]);
      setStandardInputTerminal(false);
    });

    /** Runs `library` with `flags` exactly as the CLI would. */
    async function runLibrary(...flags: string[]): Promise<void> {
      await runCommandLine({
        argv: ["library", ...flags],
        providers: [
          IngestionOptionsService,
          LibraryCommand,
          { provide: LoggerService, useValue: createMock<LoggerService>() },
          { provide: LIBRARY_PROVIDERS_TOKEN, useValue: providers },
          { provide: LibraryTextsService, useValue: libraryTexts },
        ],
      });
    }

    /** The ingest options each provider was run with, keyed by provider name. */
    function ingestCalls(): Record<string, unknown[]> {
      return Object.fromEntries(
        providers.map((provider) => [
          provider.name,
          vi.mocked(provider.ingest).mock.calls.map(([, options]) => options),
        ]),
      );
    }

    it("runs only --provider with the given --author and --text without prompting", async () => {
      await runLibrary(
        "--provider=perseus",
        "--author=not-downloaded-yet",
        "--text=not-downloaded-yet/text",
      );

      expect(ingestCalls()).toStrictEqual({
        perseus: [
          { author: "not-downloaded-yet", text: "not-downloaded-yet/text" },
        ],
        thelatinlibrary: [],
      });
      expect(promptsMock).not.toHaveBeenCalled();
    });

    it("rejects an unknown --provider before running any provider", async () => {
      await expect(runLibrary("--provider=invalid")).rejects.toThrow(
        'Provider "invalid" not found.',
      );

      expect(ingestCalls()).toStrictEqual({ perseus: [], thelatinlibrary: [] });
    });

    it("runs every provider without prompting when standard input is not a terminal", async () => {
      await runLibrary();

      expect(ingestCalls()).toStrictEqual({
        perseus: [{}],
        thelatinlibrary: [{}],
      });
      expect(promptsMock).not.toHaveBeenCalled();
      expect(libraryTexts.listPaths).not.toHaveBeenCalled();
    });

    it("fails naming every provider that failed, after running them all", async () => {
      for (const provider of providers) {
        vi.mocked(provider.ingest).mockRejectedValueOnce(new Error("down"));
      }

      await expect(runLibrary()).rejects.toThrow(
        "Failed loading the library sources: perseus, thelatinlibrary",
      );
    });

    it("prompts for the provider, author and text a terminal run leaves out", async () => {
      setStandardInputTerminal(true);
      promptsMock
        .mockResolvedValueOnce({ choice: "thelatinlibrary" })
        .mockResolvedValueOnce({ choice: "cicero" })
        .mockResolvedValueOnce({ choice: "cicero/de-oratore" });

      await runLibrary();

      expect(promptsMock).toHaveBeenCalledTimes(3);
      expect(ingestCalls()).toStrictEqual({
        perseus: [],
        thelatinlibrary: [{ author: "cicero", text: "cicero/de-oratore" }],
      });
    });

    it("fails instead of running providers when a prompt is cancelled", async () => {
      setStandardInputTerminal(true);
      promptsMock.mockResolvedValueOnce({});

      await expect(runLibrary()).rejects.toThrow(
        "Prompt cancelled: Select the provider",
      );

      expect(ingestCalls()).toStrictEqual({ perseus: [], thelatinlibrary: [] });
    });
  });
});
