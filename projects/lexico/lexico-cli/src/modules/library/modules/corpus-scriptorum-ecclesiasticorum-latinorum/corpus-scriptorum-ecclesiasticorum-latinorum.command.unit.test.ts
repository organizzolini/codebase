import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { serveRepository } from "../../../../../testing/library-sources";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";
import { TeiSourcesService } from "../tei-sources/tei-sources.service";

import { CorpusScriptorumEcclesiasticorumLatinorumCommand } from "./corpus-scriptorum-ecclesiasticorum-latinorum.command";

describe(CorpusScriptorumEcclesiasticorumLatinorumCommand, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
    IngestionRunService,
    TeiSourcesService,
  ];
  let command: CorpusScriptorumEcclesiasticorumLatinorumCommand;

  beforeAll(async () => {
    const built = await buildTestingModule(
      CorpusScriptorumEcclesiasticorumLatinorumCommand,
      {
        providers,
      },
    );

    command = built.instance;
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

  it("stores each latin XML file of the tree in its range, and no other", async () => {
    serveRepository(
      [
        "data/a-lat.xml",
        "data/b-greek.txt",
        "data/__cts__.xml",
        "a.xml",
        "data/z-lat.xml",
      ],
      () => new Response("<xml/>"),
    );

    await command.run([], { end: "data/y" });

    expect(librarySources.save.mock.calls).toStrictEqual([
      [
        "corpus-scriptorum-ecclesiasticorum-latinorum",
        "data/a-lat.xml",
        "<xml/>",
      ],
    ]);
  });

  it("takes its bounds as written", () => {
    expect(command.parseStart("data/a.xml")).toBe("data/a.xml");
    expect(command.parseEnd("data/b.xml")).toBe("data/b.xml");
  });
});
