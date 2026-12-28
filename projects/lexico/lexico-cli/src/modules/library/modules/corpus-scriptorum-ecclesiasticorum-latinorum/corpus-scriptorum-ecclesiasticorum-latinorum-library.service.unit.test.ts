import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { emptyLibrary } from "../../../../../testing/library-sources";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibraryService } from "../../library.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";
import { TeiSourcesService } from "../tei-sources/tei-sources.service";

import { CorpusScriptorumEcclesiasticorumLatinorumLibraryService } from "./corpus-scriptorum-ecclesiasticorum-latinorum-library.service";

import type { LoadedLibrary } from "../../library.types";

describe(CorpusScriptorumEcclesiasticorumLatinorumLibraryService, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
    IngestionRunService,
    LibraryService,
    TeiSourcesService,
  ];
  let service: CorpusScriptorumEcclesiasticorumLatinorumLibraryService;

  beforeAll(async () => {
    const built = await buildTestingModule(
      CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
      {
        providers,
      },
    );

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
      { providers },
    );

    expect(instance).toBeInstanceOf(
      CorpusScriptorumEcclesiasticorumLatinorumLibraryService,
    );
    expect(instance.name).toBe("corpus-scriptorum-ecclesiasticorum-latinorum");
  });

  /** Loads one stored file of this header and body. */
  const load = async (
    header: string,
    body: string,
    options?: { author?: string },
  ): Promise<LoadedLibrary> => {
    const library = emptyLibrary();
    librarySources.listPaths.mockResolvedValueOnce(["data/a.xml"]);
    librarySources.readContent.mockResolvedValueOnce(
      `<TEI>${header}<body>${body}</body></TEI>`,
    );
    await service.ingest(library, options);
    return library;
  };

  it("loads a file's text with its edition", async () => {
    const library = await load(
      `<titleStmt><author>Augustine</author><title>Sermons</title></titleStmt>
       <editionStmt><edition>First edition</edition></editionStmt>`,
      "<p>sample content</p>",
    );

    const markdown = library.texts.get("augustine/sermons");
    for (const part of [
      "collection: CSEL",
      "edition: First edition",
      "source_url: https://raw.githubusercontent.com/OpenGreekAndLatin/csel-dev/master/data/a.xml",
      "# Sermons\n\nsample content\n",
    ]) {
      expect(markdown).toContain(part);
    }
  });

  it.each([
    [
      "numbers a paragraph and drops its notes",
      '<p n="1">sample <note>ignore</note> content</p><l>verse</l>',
      "**1** sample content\n\nverse",
    ],
    [
      "skips a paragraph that is only a note",
      "<p><note>remove me</note></p><p>kept line</p>",
      "kept line",
    ],
    [
      "reads a text part only when it holds no paragraph",
      '<div type="textpart"><p>nested</p></div><div type="textpart">outer text</div>',
      "nested\n\nouter text",
    ],
  ])("%s", async (_name, body, content) => {
    const library = await load("<titleStmt/>", body);

    // A file without names takes the corpus's own.
    expect(library.texts.get("unknown-author/unknown-title")).toContain(
      `# Unknown Title\n\n${content}\n`,
    );
  });

  it("loads no text without a word", async () => {
    const library = await load("<titleStmt/>", "<p>12345</p>");

    expect(library.texts.size).toBe(0);
    expect([...library.kept]).toStrictEqual(["unknown-author/unknown-title"]);
  });

  it("loads only the chosen author", async () => {
    const library = await load("<titleStmt/>", "<p>sample</p>", {
      author: "augustine",
    });

    expect(library.texts.size).toBe(0);
  });
});
