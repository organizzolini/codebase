import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import * as cheerio from "cheerio";
import _ from "lodash";
import YAML from "yaml";

import { Author, Text, textCollection } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibraryService } from "../../library.service";
import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { PerseusLibraryTextExtractionService } from "./modules/perseus-library-text-extraction/perseus-library-text-extraction.service";

import type { LoadedLibrary } from "../../library.types";
import type { PerseusMarkdownFile } from "./perseus.types";

/**
 * Service for ingesting Perseus DL Latin texts.
 */
@Injectable()
export class PerseusLibraryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly perseusLibraryTextExtractionProvider: PerseusLibraryTextExtractionService,
    private readonly logger: LoggerService,
    @Inject(LibraryService) private readonly libraryService: LibraryService,
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly ingestionRunService: IngestionRunService,
  ) {
    this.logger.setContext(PerseusLibraryService.name);
  }

  readonly name = "perseus";

  /**
   * Builds structured data used during Perseus XML ingestion.
   */
  private addPerseusTextEntity(args: {
    author: Author;
    metadata: Record<string, string | string[]>;
    rawTitle: string;
    relativeSourcePath: string;
    titleSlug: string;
  }): void {
    const { author, metadata, rawTitle, relativeSourcePath, titleSlug } = args;
    const textEntity = new Text();
    textEntity.metadata = { ...metadata, sourceUrl: relativeSourcePath };
    textEntity.title = rawTitle;
    textEntity.slug = titleSlug;
    textEntity.type = "text";
    author.texts.push(textEntity);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Persists generated output for Perseus XML ingestion.
   */
  private addSourceTextForAuthor(args: {
    $: cheerio.CheerioAPI;
    author: Author;
    authorSlug: string;
    library: LoadedLibrary;
    metadata: Record<string, string | string[]>;
    rawTitle: string;
    relativeSourcePath: string;
    titleSlug: string;
  }): void {
    const {
      $,
      author,
      authorSlug,
      library,
      metadata,
      rawTitle,
      relativeSourcePath,
      titleSlug,
    } = args;
    this.addPerseusTextEntity({
      author,
      metadata,
      rawTitle,
      relativeSourcePath,
      titleSlug,
    });
    this.addSourceTexts({
      $,
      authorSlug,
      library,
      metadata,
      rawTitle,
      relativeSourcePath,
      titleSlug,
    });
  }

  /**
   * Persists generated output for Perseus XML ingestion.
   */
  private addSourceTexts(args: {
    $: cheerio.CheerioAPI;
    authorSlug: string;
    library: LoadedLibrary;
    metadata: Record<string, string | string[]>;
    rawTitle: string;
    relativeSourcePath: string;
    titleSlug: string;
  }): void {
    const {
      $,
      authorSlug,
      library,
      metadata,
      rawTitle,
      relativeSourcePath,
      titleSlug,
    } = args;
    const { attributes, remaining } = this.libraryService.splitTextAttributes(
      textCollection.perseus,
      metadata,
    );
    const frontmatterObject: Record<string, unknown> = {
      author: authorSlug,
      ...attributes,
      type: "text",
    };
    const textMetadata = {
      ...remaining,
      source_url: `https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/${relativeSourcePath}`,
    };
    if (Object.keys(textMetadata).length > 0) {
      frontmatterObject["text_metadata"] = textMetadata;
    }
    const filesToWrite: PerseusMarkdownFile[] = [];
    this.perseusLibraryTextExtractionProvider.extractTextNodes({
      $,
      $element: $("body"),
      currentPath: [titleSlug],
      currentTitle: rawTitle,
      filesToWrite,
      rawTitle,
    });
    // No usable text: whatever it gave before stays.
    if (filesToWrite.length === 0) {
      library.kept.add(path.posix.join(authorSlug, titleSlug));
      this.logger.warn("📜 Skipping empty or invalid text", undefined, {
        relativeSourcePath,
      });
    }
    for (const file of filesToWrite) {
      const fm = { ...frontmatterObject, title: file.title };
      library.texts.set(
        path.posix.join(authorSlug, file.relativePath).slice(0, -".md".length),
        `---\n${YAML.stringify(fm)}---\n\n# ${file.title}\n\n${file.content}\n`,
      );
    }
  }

  /**
   * The stored XML files, in path order.
   */
  private async collectSourceXmlPaths(): Promise<string[]> {
    const paths = await this.librarySourcesService.listPaths(
      LIBRARY_SOURCES.perseus,
    );
    const xmlPaths = paths.filter((xmlPath) => xmlPath.endsWith(".xml"));
    if (xmlPaths.length === 0) {
      this.logger.error(
        `📁 Found no stored XML files. Did you run the perseus command first?`,
      );
    } else {
      this.logger.info("🗂️ Found stored Latin XML files", undefined, {
        count: xmlPaths.length,
      });
    }
    return xmlPaths;
  }

  /**
   * Extracts normalized content for Perseus XML ingestion.
   */
  private extractPerseusMetadata(
    $: cheerio.CheerioAPI,
    relativeSourcePath: string,
  ): Record<string, string | string[]> {
    const metadata: Record<string, string | string[]> = {};
    const editors = $("titleStmt editor")
      .map((_index, element) => $(element).text().trim())
      .get();
    if (editors.length > 0) {
      metadata["editors"] = editors;
    }
    const publisher =
      $("sourceDesc biblStruct publisher").first().text().trim() ||
      $("sourceDesc publisher").first().text().trim();
    if (publisher) {
      metadata["publisher"] = publisher;
    }
    const printDate =
      $("sourceDesc biblStruct date").first().text().trim() ||
      $("sourceDesc date").first().text().trim();
    if (printDate) {
      metadata["print_publication_date"] = printDate;
    }
    const urnMatch = /(phi\d+\.phi\d+\.perseus-lat\d+)/.exec(
      relativeSourcePath,
    );
    if (urnMatch) {
      metadata["cts_urn"] = `urn:cts:latinLit:${urnMatch[1]}`;
    }
    return metadata;
  }

  /**
   * Resolves derived values needed by Perseus XML ingestion.
   */
  private getOrCreatePerseusAuthor(args: {
    authorSlug: string;
    authorsMap: Map<string, Author>;
    rawAuthor: string;
    relativeSourcePath: string;
  }): Author {
    const { authorSlug, authorsMap, rawAuthor, relativeSourcePath } = args;
    let author = authorsMap.get(authorSlug);
    if (!author) {
      author = new Author();
      author.name = rawAuthor;
      author.metadata = { sourceUrl: relativeSourcePath };
      author.slug = authorSlug;
      author.texts = [];
      authorsMap.set(authorSlug, author);
    }
    return author;
  }

  /**
   * Returns whether the current input should proceed in Perseus XML ingestion.
   */
  private isFilteredOut(
    rawAuthor: string,
    rawTitle: string,
    options?: { author?: string; text?: string },
  ): boolean {
    const authorSlug = _.kebabCase(rawAuthor);
    const titleSlug = _.kebabCase(rawTitle);
    const textSlug = `${authorSlug}/${titleSlug}`;
    if (options?.author && authorSlug !== options.author) {
      return true;
    }
    if (options?.text && textSlug !== options.text) {
      return true;
    }
    return false;
  }

  /**
   * Loads source data required by Perseus XML ingestion.
   */
  private async loadSourceXmlFile(args: { xmlPath: string }): Promise<{
    $: cheerio.CheerioAPI;
    isHalfNamed: boolean;
    rawAuthor: string;
    rawTitle: string;
  }> {
    const { xmlPath } = args;
    const xmlContent = await this.librarySourcesService.readContent(
      LIBRARY_SOURCES.perseus,
      xmlPath,
    );
    const $ = cheerio.load(xmlContent, { xml: true });
    const rawAuthor = $("titleStmt author").first().text().trim();
    const rawTitle = $("titleStmt title").first().text().trim();
    const isTruncated = this.libraryService.isTruncated(xmlContent);
    // Truncated before its names end, a name may be half read.
    const isHalfNamed = isTruncated && !xmlContent.includes("</titleStmt>");
    // A truncated body is not text to store.
    if (isTruncated) $("body").remove();
    return { $, isHalfNamed, rawAuthor, rawTitle };
  }

  /**
   * Processes one workflow step for Perseus XML ingestion.
   */
  private async processPerseusFile(args: {
    authorsMap: Map<string, Author>;
    index: number;
    library: LoadedLibrary;
    options?: { author?: string; text?: string };
    total: number;
    xmlPath: string;
  }): Promise<void> {
    const { authorsMap, index, library, options, total, xmlPath } = args;
    this.logger.info("📜 Starting processing", undefined, { xmlPath });
    try {
      await this.processSourceXmlFile({
        authorsMap,
        library,
        xmlPath,
        ...(options ? { options } : {}),
      });
      this.logger.info("📜 Completed processing", undefined, {
        current: index + 1,
        percent: Number((((index + 1) / total) * 100).toFixed(2)),
        total,
        xmlPath,
      });
    } catch (error) {
      if (this.ingestionRunService.isDatabaseFailure(error)) throw error;
      library.unreadable.add(xmlPath);
      this.logger.warn("📜 Failed processing", undefined, {
        reason: String(error),
        xmlPath,
      });
    }
  }

  /**
   * Processes one workflow step for Perseus XML ingestion.
   */
  private async processSourceXmlFile(args: {
    authorsMap: Map<string, Author>;
    library: LoadedLibrary;
    options?: { author?: string; text?: string };
    xmlPath: string;
  }): Promise<void> {
    const { authorsMap, library, options, xmlPath } = args;
    const { $, isHalfNamed, rawAuthor, rawTitle } =
      await this.loadSourceXmlFile({ xmlPath });
    if (!rawAuthor || !rawTitle || isHalfNamed) {
      library.unreadable.add(xmlPath);
      this.logger.warn("🏷️ Missing metadata in file", undefined, { xmlPath });
      return;
    }
    if (this.isFilteredOut(rawAuthor, rawTitle, options)) {
      return;
    }
    const relativeSourcePath = xmlPath;
    const authorSlug = _.kebabCase(rawAuthor);
    const titleSlug = _.kebabCase(rawTitle);
    const metadata = this.extractPerseusMetadata($, relativeSourcePath);
    const author = this.getOrCreatePerseusAuthor({
      authorSlug,
      authorsMap,
      rawAuthor,
      relativeSourcePath,
    });
    this.addSourceTextForAuthor({
      $,
      author,
      authorSlug,
      library,
      metadata,
      rawTitle,
      relativeSourcePath,
      titleSlug,
    });
  }

  /**
   * Fetch authors and works, and load their markdown texts.
   */
  async ingest(
    library: LoadedLibrary,
    options?: { author?: string; text?: string },
  ): Promise<Author[]> {
    this.logger.info("🗂️ Ingesting Perseus from the stored files");
    const xmlPaths = await this.collectSourceXmlPaths();
    if (xmlPaths.length === 0) {
      library.unreadable.add("no stored XML file");
      return [];
    }
    const authorsMap = new Map<string, Author>();
    for (let index = 0; index < xmlPaths.length; index++) {
      const xmlPath = xmlPaths[index];
      if (!xmlPath) {
        continue;
      }
      await this.processPerseusFile({
        authorsMap,
        index,
        library,
        total: xmlPaths.length,
        xmlPath,
        ...(options ? { options } : {}),
      });
    }
    return [...authorsMap.values()];
  }

  // 🌎 Public Methods
}
