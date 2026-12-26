import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "./corpus-scriptorum-ecclesiasticorum-latinorum.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";

type Fetch = (url: string) => Promise<Response>;

describe(CorpusScriptorumEcclesiasticorumLatinorumCommand, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
    IngestionRunService,
  ];
  let command: CorpusScriptorumEcclesiasticorumLatinorumCommand;
  let logger: BuiltTestingModule<CorpusScriptorumEcclesiasticorumLatinorumCommand>["logger"];

  beforeAll(async () => {
    const built = await buildTestingModule(
      CorpusScriptorumEcclesiasticorumLatinorumCommand,
      {
        providers,
      },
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
      CorpusScriptorumEcclesiasticorumLatinorumCommand,
      { providers },
    );

    expect(instance).toBeInstanceOf(
      CorpusScriptorumEcclesiasticorumLatinorumCommand,
    );
  });

  it("sets logger context", async () => {
    await expectLoggerContext(
      CorpusScriptorumEcclesiasticorumLatinorumCommand,
      { providers },
    );
  });

  /** A tree of these paths, whose files answer with `file`. */
  const serve = (paths: string[], file: () => Response): void => {
    vi.stubGlobal(
      "fetch",
      vi.fn<Fetch>(async (url) =>
        url.startsWith("https://api.github.com/")
          ? Response.json({
              tree: paths.map((path) => ({ path, type: "blob" })),
            })
          : await Promise.resolve(file()),
      ),
    );
  };

  it("stores each latin XML file of the tree, and no other", async () => {
    serve(
      ["data/a-lat.xml", "data/b-greek.txt", "data/__cts__.xml", "a.xml"],
      () => new Response("<xml/>"),
    );

    await command.run();

    expect(librarySources.save.mock.calls).toStrictEqual([
      [
        "corpus-scriptorum-ecclesiasticorum-latinorum",
        "data/a-lat.xml",
        "<xml/>",
      ],
    ]);
  });

  it("logs a refused file with its status, and goes on", async () => {
    serve(
      ["data/a-lat.xml", "data/b-lat.xml"],
      () => new Response("", { status: 403 }),
    );

    await expect(command.run()).rejects.toThrow("was stored, of 2 tried");

    expect(librarySources.save).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith("📥 Failed fetching", undefined, {
      fileUrl:
        "https://raw.githubusercontent.com/OpenGreekAndLatin/csel-dev/master/data/a-lat.xml",
      status: 403,
    });
    expect(logger.info).toHaveBeenCalledWith("📍 Reached position", undefined, {
      position: "data/b-lat.xml",
    });
  });

  it("logs a broken connection once, with its stack, and goes on", async () => {
    serve(["data/a-lat.xml", "data/b-lat.xml"], () => {
      throw new Error("reset");
    });

    await expect(command.run()).rejects.toThrow("was stored, of 2 tried");

    expect(librarySources.save).not.toHaveBeenCalled();
    expect(vi.mocked(logger.error).mock.calls).toStrictEqual(
      ["data/a-lat.xml", "data/b-lat.xml"].map((xmlPath) => [
        "📥 Failed downloading",
        expect.stringContaining("Error: reset\n    at ") as string,
        { xmlPath },
      ]),
    );
  });

  it("stops when a file cannot be saved", async () => {
    serve(["data/a-lat.xml"], () => new Response("<xml/>"));
    librarySources.save.mockRejectedValueOnce(new Error("no database"));

    await expect(command.run()).rejects.toThrow("no database");
  });

  it.each([
    ["refused", new Response("", { status: 403 })],
    ["of another shape", Response.json({ tree: [{ path: 1 }] })],
  ])("stops when the tree is %s", async (_name, response) => {
    vi.stubGlobal("fetch", vi.fn<Fetch>().mockResolvedValue(response));

    await expect(command.run()).rejects.toThrow(/tree/);
  });

  it("takes its bounds as written", () => {
    expect(command.parseStart("data/a.xml")).toBe("data/a.xml");
    expect(command.parseEnd("data/b.xml")).toBe("data/b.xml");
  });
});
