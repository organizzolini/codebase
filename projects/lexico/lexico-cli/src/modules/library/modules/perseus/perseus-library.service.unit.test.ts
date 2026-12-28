import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { emptyLibrary } from "../../../../../testing/library-sources";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibraryService } from "../../library.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";
import { TeiSourcesService } from "../tei-sources/tei-sources.service";

import { PerseusLibraryTextExtractionService } from "./modules/perseus-library-text-extraction/perseus-library-text-extraction.service";
import { PerseusLibraryService } from "./perseus-library.service";

import type { LoadedLibrary } from "../../library.types";

describe(PerseusLibraryService, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
    IngestionRunService,
    LibraryService,
    PerseusLibraryTextExtractionService,
    TeiSourcesService,
  ];
  let service: PerseusLibraryService;

  beforeAll(async () => {
    const built = await buildTestingModule(PerseusLibraryService, {
      providers,
    });

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(PerseusLibraryService, {
      providers,
    });

    expect(instance).toBeInstanceOf(PerseusLibraryService);
    expect(instance.name).toBe("perseus");
  });

  /** Loads one stored file of this body. */
  const load = async (
    path: string,
    body: string,
    options?: { author?: string },
  ): Promise<LoadedLibrary> => {
    const library = emptyLibrary();
    librarySources.listPaths.mockResolvedValueOnce([path]);
    librarySources.readContent.mockResolvedValueOnce(
      `<TEI><titleStmt><author>Vergil</author><title>Aeneid</title></titleStmt><body>${body}</body></TEI>`,
    );
    await service.ingest(library, options);
    return library;
  };

  it("loads a text for each part, with the work's CTS URN", async () => {
    const library = await load(
      "data/phi0690/phi003/phi0690.phi003.perseus-lat2.xml",
      `<div type="textpart" subtype="book" n="1"><p>arma</p></div>
       <div type="textpart" subtype="book" n="2"><p>virum</p></div>`,
    );

    expect([...library.texts.keys()]).toStrictEqual([
      "vergil/aeneid/book-1",
      "vergil/aeneid/book-2",
    ]);

    const markdown = library.texts.get("vergil/aeneid/book-1");
    for (const part of [
      "collection: Perseus",
      "source_url: https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/data/phi0690/phi003/phi0690.phi003.perseus-lat2.xml",
      "work_identifier: urn:cts:latinLit:phi0690.phi003.perseus-lat2",
      "# Book 1\n\narma\n",
    ]) {
      expect(markdown).toContain(part);
    }
  });

  it("leaves out the CTS URN of a path without one", async () => {
    const library = await load("data/aeneid.xml", "<p>arma</p>");

    expect(library.texts.get("vergil/aeneid")).toContain("arma");
    expect(library.texts.get("vergil/aeneid")).not.toContain("work_identifier");
  });

  it("loads only the chosen author", async () => {
    const library = await load("data/aeneid.xml", "<p>arma</p>", {
      author: "ovid",
    });

    expect(library.texts.size).toBe(0);
  });
});
