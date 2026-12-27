import { Injectable } from "@nestjs/common";

import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { TeiSourcesService } from "../tei-sources/tei-sources.service";

import { PerseusLibraryTextExtractionService } from "./modules/perseus-library-text-extraction/perseus-library-text-extraction.service";
import { PERSEUS_CORPUS } from "./perseus.constants";

import type { LoadedLibrary } from "../../library.types";
import type { TeiFile, TeiText } from "../tei-sources/tei-sources.types";
import type { PerseusMarkdownFile } from "./perseus.types";

/**
 * Service for ingesting Perseus DL Latin texts.
 */
@Injectable()
export class PerseusLibraryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly perseusLibraryTextExtractionProvider: PerseusLibraryTextExtractionService,
    private readonly teiSourcesService: TeiSourcesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  readonly name = LIBRARY_SOURCES.perseus;

  // 🔏 Private Methods

  /** The CTS URN the file's path holds. */
  private readWorkIdentifier(path: string): string | undefined {
    const urn = /phi\d+\.phi\d+\.perseus-lat\d+/.exec(path)?.[0];
    return urn === undefined ? undefined : `urn:cts:latinLit:${urn}`;
  }

  /** One text for each part of the file that holds paragraphs. */
  private splitTexts({ $, title, titleSlug }: TeiFile): TeiText[] {
    const filesToWrite: PerseusMarkdownFile[] = [];
    this.perseusLibraryTextExtractionProvider.extractTextNodes({
      $,
      $element: $("body"),
      currentPath: [titleSlug],
      currentTitle: title,
      filesToWrite,
      rawTitle: title,
    });
    return filesToWrite.map((file) => ({
      content: file.content,
      path: file.relativePath.slice(0, -".md".length),
      title: file.title,
    }));
  }

  // 🌎 Public Methods

  /** Loads the texts of the stored files. */
  async ingest(
    library: LoadedLibrary,
    options?: { author?: string; text?: string },
  ): Promise<void> {
    await this.teiSourcesService.load({
      corpus: PERSEUS_CORPUS,
      library,
      options,
      readAttributes: ({ path }) => ({
        workIdentifier: this.readWorkIdentifier(path),
      }),
      readTexts: (file) => this.splitTexts(file),
    });
  }
}
