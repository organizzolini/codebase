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

import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "./corpus-scriptorum-ecclesiasticorum-latinorum.command";

import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

vi.mock("node:fs/promises", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

type Fetch = (url: string) => Promise<Response>;

describe(CorpusScriptorumEcclesiasticorumLatinorumCommand, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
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
    vi.mocked(appendFile).mockResolvedValue(undefined);
    librarySources.save.mockResolvedValue(undefined);
    librarySources.selectRange.mockImplementation((paths) => paths);
    mockErrorLogEntries(logger);
    setErrorLogFilePath(
      command,
      "/tmp/corpus-scriptorum-ecclesiasticorum-latinorum-errors.log",
    );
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

  it.each([
    ["a refused file", "warn", () => new Response("", { status: 403 })],
    [
      "a broken connection",
      "error",
      (): Response => {
        throw new Error("reset");
      },
    ],
  ])("saves nothing for %s and goes on", async (_name, level, file) => {
    serve(["data/a-lat.xml", "data/b-lat.xml"], file);

    await command.run();

    expect(librarySources.save).not.toHaveBeenCalled();
    expect(logger[level as "error" | "warn"]).toHaveBeenCalledWith(
      level === "warn" ? "📥 Failed fetching" : "📥 Failed downloading",
      level === "warn" ? undefined : "Error: reset",
      expect.anything(),
    );
    expect(logger.info).toHaveBeenCalledWith("📍 Reached position", undefined, {
      position: "data/b-lat.xml",
    });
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
