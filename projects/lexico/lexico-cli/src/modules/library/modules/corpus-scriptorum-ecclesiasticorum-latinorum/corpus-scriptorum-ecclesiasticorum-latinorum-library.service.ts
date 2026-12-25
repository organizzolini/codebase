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

import type { LoadedLibrary } from "../../library.types";

/**
 * Service for ingesting CSEL (Corpus Scriptorum Ecclesiasticorum Latinorum) texts.
 */
@Injectable()
export class CorpusScriptorumEcclesiasticorumLatinorumLibraryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(LibraryService) private readonly libraryService: LibraryService,
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly ingestionRunService: IngestionRunService,
  ) {
    this.logger.setContext(
      CorpusScriptorumEcclesiasticorumLatinorumLibraryService.name,
    );
  }

  readonly name = "corpus-scriptorum-ecclesiasticorum-latinorum";

  /**
   * Persists generated output for CSEL library text generation.
   */
  private addSourceTextForAuthor(args: {
    $: cheerio.CheerioAPI;
    author: Author;
    library: LoadedLibrary;
    resolved: {
      authorSlug: string;
      metadata: Record<string, string>;
      rawTitle: string;
      relativeSourcePath: string;
      titleSlug: string;
    };
  }): boolean {
    const { $, author, library, resolved } = args;
    const { authorSlug, metadata, rawTitle, relativeSourcePath, titleSlug } =
      resolved;
    const textEntity = this.createCselTextEntity({
      metadata,
      rawTitle,
      relativeSourcePath,
      titleSlug,
    });
    author.texts.push(textEntity);
    const paragraphs = this.extractParagraphs($);
    const markdown = this.buildCselTextContent({
      authorSlug,
      metadata,
      paragraphs,
      rawTitle,
      relativeSourcePath,
    });
    if (!markdown) {
      library.kept.add(`${authorSlug}/${titleSlug}`);
      return false;
    }
    library.texts.set(`${authorSlug}/${titleSlug}`, markdown);
    return true;
  }

  /**
   * Builds structured data used during CSEL library text generation.
   */
  private buildCselTextContent(args: {
    authorSlug: string;
    metadata: Record<string, string>;
    paragraphs: string[];
    rawTitle: string;
    relativeSourcePath: string;
  }): null | string {
    const { authorSlug, metadata, paragraphs, rawTitle, relativeSourcePath } =
      args;
    if (!this.libraryService.hasValidTextContent(paragraphs)) return null;
    const { attributes, remaining } = this.libraryService.splitTextAttributes(
      textCollection.csel,
      metadata,
    );
    const textMetadata = {
      ...remaining,
      source_url: `https://raw.githubusercontent.com/OpenGreekAndLatin/csel-dev/master/${relativeSourcePath}`,
    };
    const frontmatterObject: Record<string, unknown> = {
      author: authorSlug,
      ...attributes,
      title: rawTitle,
      type: "text",
    };
    if (Object.keys(textMetadata).length > 0) {
      frontmatterObject["text_metadata"] = textMetadata;
    }
    let markdown = `---\n${YAML.stringify(frontmatterObject)}---\n\n`;
    markdown += `# ${rawTitle}\n\n`;
    markdown += `${paragraphs.join("\n\n")}\n`;
    return markdown;
  }

  /**
   * Returns whether the current input should proceed in CSEL library text generation.
   */
  private checkTextFilter(
    options: undefined | { author?: string; text?: string },
    authorSlug: string,
    textSlug: string,
  ): boolean {
    if (options?.author && authorSlug !== options.author) return true;
    if (options?.text && textSlug !== options.text) return true;
    return false;
  }

  /**
   * The stored XML files, in path order.
   */
  private async collectSourceXmlPaths(): Promise<string[]> {
    const paths = await this.librarySourcesService.listPaths(
      LIBRARY_SOURCES.csel,
    );
    const xmlPaths = paths.filter((xmlPath) => xmlPath.endsWith(".xml"));
    if (xmlPaths.length === 0) {
      this.logger.error(
        `📁 Found no stored XML files. Did you run the corpus-scriptorum-ecclesiasticorum-latinorum command first?`,
      );
    }
    return xmlPaths;
  }

  /**
   * Builds structured data used during CSEL library text generation.
   */
  private createCselTextEntity(args: {
    metadata: Record<string, string>;
    rawTitle: string;
    relativeSourcePath: string;
    titleSlug: string;
  }): Text {
    const { metadata, rawTitle, relativeSourcePath, titleSlug } = args;
    const textEntity = new Text();
    textEntity.metadata = { ...metadata, sourceUrl: relativeSourcePath };
    textEntity.title = rawTitle;
    textEntity.slug = titleSlug;
    textEntity.type = "text";
    return textEntity;
  }

  /**
   * Extracts normalized content for CSEL library text generation.
   */
  private extractParagraphs($: cheerio.CheerioAPI): string[] {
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

  /**
   * Resolves derived values needed by CSEL library text generation.
   */
  private getMetadata($: cheerio.CheerioAPI): Record<string, string> {
    const metadata: Record<string, string> = {};
    const edition = $("editionStmt edition").first().text().trim();
    if (edition) metadata["edition"] = edition;
    const editors = $("titleStmt editor")
      .map((_index, element) => $(element).text().trim())
      .get();
    if (editors.length > 0) metadata["editors"] = editors.join(", ");

    const publisher =
      $("sourceDesc biblStruct publisher").first().text().trim() ||
      $("sourceDesc publisher").first().text().trim();
    if (publisher) metadata["publisher"] = publisher;

    const printDate =
      $("sourceDesc biblStruct date").first().text().trim() ||
      $("sourceDesc date").first().text().trim();
    if (printDate) metadata["print_publication_date"] = printDate;

    return metadata;
  }

  /**
   * Resolves derived values needed by CSEL library text generation.
   */
  private getOrCreateAuthor(args: {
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
   * Handles an internal workflow step for CSEL library text generation.
   */
  private logSourceProgress(args: {
    index: number;
    totalFiles: number;
    xmlPath: string;
  }): void {
    const { index, totalFiles, xmlPath } = args;
    this.logger.info("📜 Completed processing", undefined, {
      current: index + 1,
      percent: Number((((index + 1) / totalFiles) * 100).toFixed(2)),
      total: totalFiles,
      xmlPath,
    });
  }

  /** Skips a file that cannot be read, unless the database failed. */
  private markUnreadable(args: {
    error: unknown;
    library: LoadedLibrary;
    xmlPath: string;
  }): void {
    const { error, library, xmlPath } = args;
    if (this.ingestionRunService.isDatabaseFailure(error)) throw error;
    library.unreadable.add(xmlPath);
    this.logger.warn("📜 Failed processing", undefined, {
      reason: String(error),
      xmlPath,
    });
  }

  /**
   * Parses and normalizes inputs for CSEL library text generation.
   */
  private async parseSourceXmlFile(args: {
    library: LoadedLibrary;
    options: undefined | { author?: string; text?: string };
    xmlPath: string;
  }): Promise<null | {
    $: cheerio.CheerioAPI;
    resolved: {
      authorSlug: string;
      metadata: Record<string, string>;
      rawAuthor: string;
      rawTitle: string;
      relativeSourcePath: string;
      textSlug: string;
      titleSlug: string;
    };
  }> {
    const { library, options, xmlPath } = args;
    const xmlContent = await this.librarySourcesService.readContent(
      LIBRARY_SOURCES.csel,
      xmlPath,
    );
    const $ = cheerio.load(xmlContent, { xml: true });
    const isTruncated = this.libraryService.isTruncated(xmlContent);
    // Not TEI, or truncated before its names: its key cannot be known.
    if (
      $("titleStmt").length === 0 ||
      (isTruncated && !xmlContent.includes("</titleStmt>"))
    ) {
      library.unreadable.add(xmlPath);
    }
    // A truncated body is not text to store.
    if (isTruncated) $("body").remove();
    const resolved = this.resolveSourceXmlMetadata({
      $,
      options,
      xmlPath,
    });
    if (!resolved) {
      return null;
    }
    return { $, resolved };
  }

  /**
   * Processes one workflow step for CSEL library text generation.
   */
  private async processSourceXmlFile(args: {
    authorsMap: Map<string, Author>;
    index: number;
    library: LoadedLibrary;
    options: undefined | { author?: string; text?: string };
    totalFiles: number;
    xmlPath: string;
  }): Promise<void> {
    const { authorsMap, index, library, options, totalFiles, xmlPath } = args;
    this.logger.info("📜 Starting processing", undefined, { xmlPath });
    try {
      const parsedFile = await this.parseSourceXmlFile({
        library,
        options,
        xmlPath,
      });
      if (!parsedFile) {
        return;
      }
      const { $, resolved } = parsedFile;
      const { authorSlug, rawAuthor, relativeSourcePath } = resolved;
      const author = this.getOrCreateAuthor({
        authorSlug,
        authorsMap,
        rawAuthor,
        relativeSourcePath,
      });
      const appended = this.addSourceTextForAuthor({
        $,
        author,
        library,
        resolved,
      });
      if (!appended) {
        this.logger.warn("📜 Skipping empty or invalid text", undefined, {
          textSlug: resolved.textSlug,
        });
        return;
      }
      this.logSourceProgress({ index, totalFiles, xmlPath });
    } catch (error) {
      this.markUnreadable({ error, library, xmlPath });
    }
  }

  /**
   * Resolves derived values needed by CSEL library text generation.
   */
  private resolveSourceXmlMetadata(args: {
    $: cheerio.CheerioAPI;
    options: undefined | { author?: string; text?: string };
    xmlPath: string;
  }): null | {
    authorSlug: string;
    metadata: Record<string, string>;
    rawAuthor: string;
    rawTitle: string;
    relativeSourcePath: string;
    textSlug: string;
    titleSlug: string;
  } {
    const { $, options, xmlPath } = args;
    const rawAuthor =
      $("titleStmt author").first().text().trim() || "Unknown Author";
    const rawTitle =
      $("titleStmt title").first().text().trim() || "Unknown Title";
    if (!rawAuthor || !rawTitle) return null;
    const metadata = this.getMetadata($);
    const authorSlug = _.kebabCase(rawAuthor);
    const titleSlug = _.kebabCase(rawTitle);
    const textSlug = `${authorSlug}/${titleSlug}`;
    if (this.checkTextFilter(options, authorSlug, textSlug)) return null;
    const relativeSourcePath = xmlPath;
    return {
      authorSlug,
      metadata,
      rawAuthor,
      rawTitle,
      relativeSourcePath,
      textSlug,
      titleSlug,
    };
  }

  /**
   * Fetch authors and works, and load their markdown texts.
   */
  async ingest(
    library: LoadedLibrary,
    options?: { author?: string; text?: string },
  ): Promise<Author[]> {
    this.logger.info("🗂️ Ingesting CSEL from the stored files");

    const xmlPaths = await this.collectSourceXmlPaths();
    if (xmlPaths.length === 0) {
      library.unreadable.add("no stored XML file");
      return [];
    }

    this.logger.info("🗂️ Found stored Latin XML files", undefined, {
      count: xmlPaths.length,
    });

    const authorsMap = new Map<string, Author>();

    for (let index = 0; index < xmlPaths.length; index++) {
      const xmlPath = xmlPaths[index];
      if (!xmlPath) continue;

      await this.processSourceXmlFile({
        authorsMap,
        index,
        library,
        options,
        totalFiles: xmlPaths.length,
        xmlPath,
      });
    }

    return [...authorsMap.values()];
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods
}
