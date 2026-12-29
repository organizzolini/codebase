import { Inject, Injectable } from "@nestjs/common";

import { LibraryService } from "../../library.service";
import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { TeiSourcesService } from "../tei-sources/tei-sources.service";

import { CSEL_CORPUS } from "./corpus-scriptorum-ecclesiasticorum-latinorum.constants";

import type { LoadedLibrary } from "../../library.types";
import type { TeiFile, TeiText } from "../tei-sources/tei-sources.types";

/**
 * Service for ingesting CSEL (Corpus Scriptorum Ecclesiasticorum Latinorum) texts.
 */
@Injectable()
export class CorpusScriptorumEcclesiasticorumLatinorumLibraryService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LibraryService) private readonly libraryService: LibraryService,
    private readonly teiSourcesService: TeiSourcesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  readonly name = LIBRARY_SOURCES.csel;

  // 🔏 Private Methods

  /** The body's paragraphs and verse lines, without their notes. */
  private extractParagraphs($: TeiFile["$"]): string[] {
    const paragraphs: string[] = [];
    $("body")
      .find("p, l, div[type='textpart']")
      .each((_index, element) => {
        const $element = $(element);
        if ($element[0]?.name === "div" && $element.find("p, l").length > 0) {
          return;
        }

        const $clone = $element.clone();
        $clone.find("note, app, rdg, lem").remove();

        let text = $clone.text().trim();
        if (!text) return;

        text = text.replaceAll(/\s+/g, " ");

        const nAttribute = $element.attr("n");
        if (nAttribute) {
          text = `**${nAttribute}** ${text}`;
        }

        text = this.libraryService.formatLineNumber(text);
        paragraphs.push(text);
      });
    return paragraphs;
  }

  /** The file's one text, or none when it holds no word. */
  private readTexts({ $, title, titleSlug }: TeiFile): TeiText[] {
    const paragraphs = this.extractParagraphs($);
    if (!this.libraryService.hasValidTextContent(paragraphs)) return [];
    return [{ content: paragraphs.join("\n\n"), path: titleSlug, title }];
  }

  // 🌎 Public Methods

  /** Loads the texts of the stored files. */
  async ingest(
    library: LoadedLibrary,
    options?: { author?: string; text?: string },
  ): Promise<void> {
    await this.teiSourcesService.load({
      corpus: CSEL_CORPUS,
      library,
      options,
      readAttributes: ({ $ }) => ({
        edition: $("editionStmt edition").first().text().trim() || undefined,
      }),
      readTexts: (file) => this.readTexts(file),
    });
  }
}
