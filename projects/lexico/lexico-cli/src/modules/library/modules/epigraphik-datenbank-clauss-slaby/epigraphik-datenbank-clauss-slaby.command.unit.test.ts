import { appendFile } from "node:fs/promises";

import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  buildTestingModule,
  mockErrorLogEntries,
  setErrorLogFilePath,
} from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { EpigraphikDatenbankClaussSlabyCommand } from "./epigraphik-datenbank-clauss-slaby.command";

import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

vi.mock("node:fs/promises", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

type Fetch = (url: string) => Promise<Response>;

describe(EpigraphikDatenbankClaussSlabyCommand, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
  ];
  let command: EpigraphikDatenbankClaussSlabyCommand;
  let logger: BuiltTestingModule<EpigraphikDatenbankClaussSlabyCommand>["logger"];

  beforeAll(async () => {
    const built = await buildTestingModule(
      EpigraphikDatenbankClaussSlabyCommand,
      { providers },
    );

    command = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    resetCommandTestHarness();
    vi.mocked(appendFile).mockResolvedValue(undefined);
    librarySources.save.mockResolvedValue(undefined);
    librarySources.selectRange.mockImplementation((paths) => paths);
    mockErrorLogEntries(logger);
    setErrorLogFilePath(
      command,
      "/tmp/epigraphik-datenbank-clauss-slaby-errors.log",
    );
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      EpigraphikDatenbankClaussSlabyCommand,
      {
        providers,
      },
    );

    expect(instance).toBeInstanceOf(EpigraphikDatenbankClaussSlabyCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(EpigraphikDatenbankClaussSlabyCommand, {
      providers,
    });
  });

  const serve = (...answers: (() => Response)[]): void => {
    const fetch = vi.fn<Fetch>().mockResolvedValue(Response.json({ data: [] }));
    for (const answer of answers) {
      fetch.mockImplementationOnce(async () => await Promise.resolve(answer()));
    }
    vi.stubGlobal("fetch", fetch);
  };

  it("stores each chunk until the empty one", async () => {
    serve(() => Response.json({ data: [1] }));

    await command.run();

    expect(librarySources.save.mock.calls).toStrictEqual([
      [
        "epigraphik-datenbank-clauss-slaby",
        "chunk-0.json",
        JSON.stringify({ data: [1] }, null, 2),
      ],
    ]);
  });

  it.each([
    ["is refused", () => new Response("", { status: 403 })],
    ["has another shape", () => Response.json({})],
    [
      "cannot be reached",
      (): Response => {
        throw new Error("reset");
      },
    ],
  ])(
    "saves nothing for a chunk that %s and reads on",
    async (_name, answer) => {
      serve(answer);

      await command.run();

      expect(librarySources.save).not.toHaveBeenCalled();
      expect(logger.info).toHaveBeenCalledWith(
        "📍 Reached position",
        undefined,
        {
          position: "1000",
        },
      );
    },
  );

  it("stops when a chunk cannot be saved", async () => {
    serve(() => Response.json({ data: [1] }));
    librarySources.save.mockRejectedValueOnce(new Error("no database"));

    await expect(command.run()).rejects.toThrow("no database");
  });

  it("takes record numbers and refuses anything else", () => {
    expect(command.parseStart("1500")).toBe(1500);
    expect(command.parseEnd("0")).toBe(0);
    expect(() => command.parseStart("chunk-0")).toThrow("record number");
    expect(() => command.parseEnd("-1")).toThrow("record number");
  });
});
