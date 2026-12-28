import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { serveRepository } from "../../../../../testing/library-sources";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";
import { TeiSourcesService } from "../tei-sources/tei-sources.service";

import { PerseusCommand } from "./perseus.command";

describe(PerseusCommand, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
    IngestionRunService,
    TeiSourcesService,
  ];
  let command: PerseusCommand;

  beforeAll(async () => {
    const built = await buildTestingModule(PerseusCommand, { providers });

    command = built.instance;
  });

  beforeEach(() => {
    resetCommandTestHarness();
    librarySources.save.mockResolvedValue(undefined);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PerseusCommand, {
      providers,
    });

    expect(instance).toBeInstanceOf(PerseusCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PerseusCommand, { providers });
  });

  it("stores each latin XML file of the tree in its range, and no other", async () => {
    serveRepository(
      [
        "data/a-lat.xml",
        "data/b-greek.xml",
        "data/c-lat.txt",
        "data/z-lat.xml",
      ],
      () => new Response("<xml/>"),
    );

    await command.run([], { end: "data/y" });

    expect(librarySources.save.mock.calls).toStrictEqual([
      ["perseus", "data/a-lat.xml", "<xml/>"],
    ]);
  });

  it("takes its bounds as written", () => {
    expect(command.parseStart("data/a.xml")).toBe("data/a.xml");
    expect(command.parseEnd("data/b.xml")).toBe("data/b.xml");
  });
});
