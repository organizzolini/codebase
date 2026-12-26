import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { EpigraphikDatenbankClaussSlabyCommand } from "./epigraphik-datenbank-clauss-slaby.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";

type Fetch = (url: string) => Promise<Response>;

describe(EpigraphikDatenbankClaussSlabyCommand, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
    IngestionRunService,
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
    librarySources.save.mockResolvedValue(undefined);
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
    {
      answer: () => new Response("", { status: 403 }),
      level: "warn" as const,
      logged: [
        "🌐 Failed fetching records",
        undefined,
        { start: 0, status: 403 },
      ],
      name: "is refused",
    },
    {
      answer: () => Response.json({}),
      level: "warn" as const,
      logged: [
        "🌐 Received an unexpected EDCS payload shape",
        undefined,
        { start: 0 },
      ],
      name: "has another shape",
    },
    {
      answer: (): Response => {
        throw new Error("reset");
      },
      level: "error" as const,
      logged: [
        "🌐 Failed fetching chunk",
        expect.stringContaining("Error: reset\n    at ") as string,
        { start: 0 },
      ],
      name: "cannot be reached",
    },
  ])(
    "saves nothing for a chunk that $name and reads on",
    async ({ answer, level, logged }) => {
      serve(answer);

      // Its one chunk is all there is to fetch.
      await expect(command.run()).rejects.toThrow("was stored, of 1 tried");

      expect(librarySources.save).not.toHaveBeenCalled();
      expect(logger[level]).toHaveBeenCalledWith(...logged);
      expect(logger.info).toHaveBeenCalledWith(
        "📍 Reached position",
        undefined,
        { position: "1000" },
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
