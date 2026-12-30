import * as cheerio from "cheerio";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { LibraryService } from "../../../../library.service";

import { PerseusLibraryTextExtractionService } from "./perseus-library-text-extraction.service";

import type { TeiText } from "../../../tei-sources/tei-sources.types";

describe(PerseusLibraryTextExtractionService, () => {
  let service: PerseusLibraryTextExtractionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      PerseusLibraryTextExtractionService,
      { providers: [LibraryService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PerseusLibraryTextExtractionService,
      { mocks: [LibraryService] },
    );

    expect(instance).toBeInstanceOf(PerseusLibraryTextExtractionService);
  });

  /** The texts of a work called Aeneid. */
  const extract = (html: string, currentPath = ["aeneid"]): TeiText[] => {
    const $ = cheerio.load(html);
    const texts: TeiText[] = [];
    service.extractTextNodes({
      $,
      $element: $("body"),
      currentPath,
      currentTitle: "Book 1",
      rawTitle: "Aeneid",
      texts,
    });
    return texts;
  };

  /** A part of a work, holding one numbered paragraph. */
  const part = (attributes: string): string =>
    `<div type="textpart" ${attributes}><p n="1">arma virumque</p></div>`;

  const index = {
    content: "**0** proemium",
    path: "aeneid/index",
    title: "Aeneid",
  };
  const book = {
    content: "**1** arma virumque",
    path: "aeneid/book-1",
    title: "Book 1",
  };

  it.each<[string, string, string[]]>([
    [
      "p and l elements, without their notes",
      '<p n="1">arma <note>ignored</note> virumque</p><l>cano</l>',
      ["**1** arma virumque", "cano"],
    ],
    [
      "paragraphs, dropping an empty one",
      "<p><note>ignored</note></p><p>arma virumque</p>",
      ["arma virumque"],
    ],
    ["text outside paragraphs", "line  10 <note>ignored</note>", ["line 10"]],
  ])("reads %s", (_kind, html, paragraphs) => {
    expect(extract(html)).toStrictEqual([
      { content: paragraphs.join("\n\n"), path: "aeneid", title: "Aeneid" },
    ]);
  });

  it.each([
    ["only numbers", "<p>12345</p>"],
    ["nothing", ""],
    ["only a note", "<note>ignored</note>"],
    ["only a skipped part", part('subtype="front" n="1"')],
    ["only a part numbered as an index", part('n="index"')],
  ])("writes no text for %s", (_kind, html) => {
    expect(extract(html)).toStrictEqual([]);
  });

  it.each([
    ["a part", part('subtype="book" n="1"'), [book]],
    [
      "a part without a kind or number",
      part(""),
      [{ ...book, path: "aeneid/section", title: "Section" }],
    ],
    [
      "a part and the paragraph beside it",
      `${part('subtype="book" n="1"')}<p n="0">proemium</p>`,
      [book, index],
    ],
    [
      "a part, but not a number beside it",
      `${part('subtype="book" n="1"')}<p>12345</p>`,
      [book],
    ],
  ])("splits off %s", (_kind, html, expected) => {
    expect(extract(html)).toStrictEqual(expected);
  });

  it("titles a nested index and leaf after their own part", () => {
    const path = ["aeneid", "book-1"];

    expect(
      extract(`${part('n="2"')}<p n="0">proemium</p>`, path),
    ).toStrictEqual([
      { ...book, path: "aeneid/book-1/section-2", title: "Section 2" },
      { ...index, path: "aeneid/book-1/index", title: "Book 1" },
    ]);
    expect(extract('<p n="1">arma virumque</p>', path)).toStrictEqual([book]);
  });
});
