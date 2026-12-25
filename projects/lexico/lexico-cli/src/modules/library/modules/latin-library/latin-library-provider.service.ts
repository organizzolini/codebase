import path from "node:path";

import { Inject, Injectable } from "@nestjs/common";
import * as cheerio from "cheerio";
import cheerioTableParser from "cheerio-tableparser";
import _ from "lodash";

import { Author, Text } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { describeError } from "../../../ingestion-run/ingestion-run.utilities";
import { LibraryService } from "../../library.service";
import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { LatinLibraryBuilderService } from "./latin-library-builder.service";

import type { LoadedLibrary } from "../../library.types";
import type { AnyNode } from "domhandler";

/**
 * Service for scraping The Latin Library.
 */
@Injectable()
export class LatinLibraryProviderService {
  // 🏗 Dependency Injection

  constructor(
    private readonly builder: LatinLibraryBuilderService,
    private readonly logger: LoggerService,
    @Inject(LibraryService) private readonly libraryService: LibraryService,
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly ingestionRunService: IngestionRunService,
  ) {
    this.logger.setContext(LatinLibraryProviderService.name);
  }

  readonly name = "thelatinlibrary";

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds structured data used during Latin Library provider ingestion.
   */
  private addFallbackText(author: Author, authorUrlObject: URL): void {
    const fallback = new Text();
    fallback.title = this.getMetadataString(author.metadata, "nickname") ?? "";
    fallback.slug = _.kebabCase(fallback.title);
    fallback.type = "text";
    fallback.metadata = { sourceUrl: authorUrlObject.href };
    author.texts = [fallback];
  }

  /**
   * Builds structured data used during Latin Library provider ingestion.
   */
  private addTextToBook(args: {
    author: Author;
    book: string;
    booksMap: Map<string, Text>;
    textEntity: Text;
  }): void {
    const { author, book, booksMap, textEntity } = args;
    if (!textEntity.metadata) {
      textEntity.metadata = {};
    }
    textEntity.metadata["book"] = book;
    let bookText = booksMap.get(book);
    if (!bookText) {
      bookText = new Text();
      bookText.type = "book";
      bookText.title = this.libraryService.toBoundedTitle(book);
      bookText.slug = this.libraryService.toBoundedSlug(book);
      bookText.childTexts = [];
      booksMap.set(book, bookText);
      author.texts.push(bookText);
    }
    bookText.childTexts.push(textEntity);
  }

  /**
   * Builds structured data used during Latin Library provider ingestion.
   */
  private buildCategoryAuthor(
    anchorElement: AnyNode,
    $cat: cheerio.CheerioAPI,
  ): Author | null {
    return this.builder.buildCategoryAuthor(anchorElement, $cat);
  }

  /**
   * Builds structured data used during Latin Library provider ingestion.
   */
  private buildRootAuthors(html: string): Author[] {
    return this.builder.buildRootAuthors(html);
  }

  /**
   * Handles an internal workflow step for Latin Library provider ingestion.
   */
  private cleanupAuthorMetadata(author: Author): void {
    if (author.metadata) {
      delete author.metadata["nickname"];
    }
    for (const text of author.texts) {
      if (text.type === "book") {
        text.childTexts.forEach((child) => {
          if (child.metadata) {
            delete child.metadata["book"];
          }
        });
      } else if (text.metadata) {
        delete text.metadata["book"];
      }
    }
  }

  /**
   * Extracts normalized content for Latin Library provider ingestion.
   */
  private collectAuthorTexts(args: {
    $: cheerio.CheerioAPI;
    author: Author;
    authorUrlObject: URL;
    library: LoadedLibrary;
  }): void {
    const { $, author, authorUrlObject, library } = args;
    const booksMap = new Map<string, Text>();
    for (const anchor of $("a").get()) {
      this.processTextLink({ $, anchor, author, authorUrlObject, booksMap });
    }
    if (author.texts.length > 0) return;
    this.addFallbackText(author, authorUrlObject);
    // The page may be a notice, so the author's other stored works stay.
    library.kept.add(author.slug);
    // No works and no text of its own: which works it had is unknown.
    const paragraphs = this.builder.parseWorkParagraphs($);
    if (!this.libraryService.hasValidTextContent(paragraphs)) {
      library.unreadable.add(authorUrlObject.href);
    }
  }

  /**
   * Handles an internal workflow step for Latin Library provider ingestion.
   */
  private async expandCategoryAuthors(
    rootAuthors: Author[],
    host: string,
    library: LoadedLibrary,
  ): Promise<Author[]> {
    const categoryHrefs = new Set([
      "christian.html",
      "ius.html",
      "medieval.html",
      "misc.html",
      "neo.html",
    ]);
    const authors: Author[] = [];
    for (const author of rootAuthors) {
      const href = this.getMetadataString(author.metadata, "sourceUrl");
      if (!href) {
        library.unreadable.add(`no page for ${author.slug}`);
        continue;
      }

      if (!categoryHrefs.has(href)) {
        authors.push(author);
        continue;
      }
      const listed = await this.listCategoryAuthors(href, host);
      if (listed.length === 0) library.unreadable.add(href);
      authors.push(...listed);
    }
    return authors;
  }

  /**
   * Returns a string metadata value by key when present.
   */
  private getMetadataString(
    metadata: null | Record<string, unknown> | undefined,
    key: string,
  ): string | undefined {
    const value = metadata?.[key];
    return typeof value === "string" ? value : undefined;
  }

  /** The authors a category page lists. */
  private async listCategoryAuthors(
    href: string,
    host: string,
  ): Promise<Author[]> {
    const catHtml = await this.readStoredPage(new URL(href, host).href, host);
    const $cat = cheerio.load(catHtml);
    cheerioTableParser($cat);
    return $cat("table a")
      .get()
      .map((anchor) => this.buildCategoryAuthor(anchor, $cat))
      .filter((author) => author !== null);
  }

  /**
   * Processes one workflow step for Latin Library provider ingestion.
   */
  private async processAuthorPage(
    author: Author,
    host: string,
    library: LoadedLibrary,
  ): Promise<void> {
    const nickname = this.getMetadataString(author.metadata, "nickname") ?? "";
    const authorPath = this.getMetadataString(author.metadata, "sourceUrl");
    if (!authorPath) {
      library.unreadable.add(`no page for ${author.slug}`);
      return;
    }

    this.logger.info("👤 Starting author metadata", undefined, { nickname });
    const authorUrlObject = new URL(authorPath, host);
    // A page named like a folder (/addison) is stored as addison/index.html, and its relative links resolve inside that folder.
    if (
      !authorUrlObject.pathname.endsWith("/") &&
      !path.extname(authorUrlObject.pathname)
    )
      authorUrlObject.pathname += "/";
    const authorText = await this.readStoredPage(authorUrlObject.href, host);
    const $ = cheerio.load(authorText);
    const additionalMetadata = this.builder.extractAuthorPageMetadata(
      $,
      author.name,
    );
    if (Object.keys(additionalMetadata).length > 0) {
      author.metadata = { ...author.metadata, ...additionalMetadata };
    }
    this.collectAuthorTexts({ $, author, authorUrlObject, library });
    this.logger.info("👤 Completed author metadata", undefined, { nickname });
  }

  /**
   * Processes one workflow step for Latin Library provider ingestion.
   */
  private processTextLink(args: {
    $: cheerio.CheerioAPI;
    anchor: AnyNode;
    author: Author;
    authorUrlObject: URL;
    booksMap: Map<string, Text>;
  }): void {
    const { $, anchor, author, authorUrlObject, booksMap } = args;
    const href = $(anchor).attr("href")?.trim();
    if (
      !href ||
      this.builder.isSkippedHref(href) ||
      !this.builder.isTextFileHref(href)
    ) {
      return;
    }
    const absoluteUrl = new URL(href, authorUrlObject.href).href;
    if (this.builder.isExternalOrSelfLink(absoluteUrl, authorUrlObject)) {
      return;
    }
    const rawBook = this.builder.findRawBookHeading(anchor, $);
    const book = rawBook ? _.startCase(rawBook) : undefined;
    const textEntity = this.builder.buildTextEntityForLink(
      anchor,
      $,
      absoluteUrl,
    );
    if (book === undefined) {
      author.texts.push(textEntity);
    } else {
      this.addTextToBook({ author, book, booksMap, textEntity });
    }
  }

  /**
   * Processes one workflow step for Latin Library provider ingestion.
   */
  private async processWork(args: {
    author: Author;
    host: string;
    index: number;
    library: LoadedLibrary;
    textFilter: string | undefined;
    total: number;
    work: Text;
  }): Promise<void> {
    const { author, host, index, library, textFilter, total, work } = args;
    const textSlug = this.builder.getTextSlug(work, author);
    if (textFilter && textSlug !== textFilter) {
      return;
    }
    this.logger.info("📜 Starting work", undefined, { textSlug });
    try {
      const written = await this.writeWorkText({
        author,
        host,
        library,
        work,
      });
      if (!written) {
        return;
      }
      this.logger.info("📜 Completed work", undefined, {
        current: index + 1,
        percent: Number((((index + 1) / total) * 100).toFixed(2)),
        textSlug,
        total,
      });
    } catch (error) {
      if (this.ingestionRunService.isDatabaseFailure(error)) throw error;
      library.kept.add(this.toKey(work, author));
      this.logger.error("📕 Failed fetching work", describeError(error), {
        textSlug,
        title: work.title,
      });
    }
  }

  /**
   * The stored page a URL names; a folder's is its `index.html`.
   *
   * @throws When neither is stored.
   */
  private async readStoredPage(
    urlString: string,
    host: string,
  ): Promise<string> {
    let relative = new URL(urlString, host).pathname;
    if (relative.endsWith("/")) relative += "index.html";
    relative = path.posix.join(".", relative);

    for (const pagePath of [relative, `${relative}/index.html`]) {
      const content = await this.librarySourcesService.findContent(
        LIBRARY_SOURCES.latinLibrary,
        pagePath,
      );
      if (content !== null) return content;
    }
    throw new Error(
      `No stored page ${relative}. Did you run the latin-library command first?`,
    );
  }

  /** A work's key, normalized as a file path would be, when a slug is empty. */
  private toKey(work: Text, author: Author): string {
    const file = `${this.builder.getTextSlug(work, author)}.md`;
    return path.posix.normalize(file).slice(0, -".md".length);
  }

  /**
   * Persists generated output for Latin Library provider ingestion.
   */
  private async writeAuthorTexts(args: {
    author: Author;
    host: string;
    library: LoadedLibrary;
    options?: { author?: string; text?: string };
  }): Promise<void> {
    const { author, host, library, options } = args;
    if (options?.author && author.slug !== options.author) {
      return;
    }
    const allTextNodes = author.texts.flatMap((text) =>
      text.type === "book" ? text.childTexts : [text],
    );
    const total = allTextNodes.length;
    for (const [index, work] of allTextNodes.entries()) {
      await this.processWork({
        author,
        host,
        index,
        library,
        textFilter: options?.text,
        total,
        work,
      });
    }
  }

  /**
   * Persists generated output for Latin Library provider ingestion.
   */
  private async writeWorkText(args: {
    author: Author;
    host: string;
    library: LoadedLibrary;
    work: Text;
  }): Promise<boolean> {
    const { author, host, library, work } = args;
    const workBook = this.getMetadataString(work.metadata, "book");
    const workPath = this.getMetadataString(work.metadata, "sourceUrl");
    if (!workPath) {
      library.kept.add(this.toKey(work, author));
      this.logger.warn("🔗 Missing source URL for work", undefined, {
        slug: work.slug,
      });
      return false;
    }

    const workHtml = await this.readStoredPage(workPath, host);
    const $work = cheerio.load(workHtml);
    const paragraphs = this.builder.parseWorkParagraphs($work);
    if (!this.libraryService.hasValidTextContent(paragraphs)) {
      library.kept.add(this.toKey(work, author));
      this.logger.warn("📜 Skipping empty or invalid text", undefined, {
        slug: work.slug,
      });
      return false;
    }
    library.texts.set(
      this.toKey(work, author),
      this.builder.buildWorkMarkdownContent({
        $work,
        author,
        paragraphs,
        work,
        workBook,
      }),
    );
    return true;
  }

  /**
   * Fetch authors and works, and load their markdown texts.
   */
  async ingest(
    library: LoadedLibrary,
    options?: { author?: string; text?: string },
  ): Promise<Author[]> {
    const host = "https://www.thelatinlibrary.com/";
    this.logger.info("🗂️ Reading the stored Latin Library pages");
    const indexHtml = await this.readStoredPage(host, host);
    const rootAuthors = this.buildRootAuthors(indexHtml);
    const authors = await this.expandCategoryAuthors(
      rootAuthors,
      host,
      library,
    );
    authors.sort((a, b) =>
      (this.getMetadataString(a.metadata, "nickname") ?? "").localeCompare(
        this.getMetadataString(b.metadata, "nickname") ?? "",
      ),
    );
    const authorsToProcess = options?.author
      ? authors.filter((a) => a.slug === options.author)
      : authors;
    for (const author of authorsToProcess) {
      await this.processAuthorPage(author, host, library);
    }
    for (const author of authors) {
      await this.writeAuthorTexts({
        author,
        host,
        library,
        ...(options ? { options } : {}),
      });
    }
    authors.forEach((author) => this.cleanupAuthorMetadata(author));
    return authors;
  }

  // 🌎 Public Methods
}
