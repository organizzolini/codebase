import * as fs from "node:fs/promises";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import * as cheerio from "cheerio";
import cheerioTableParser from "cheerio-tableparser";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { LIBRARY_SOURCES } from "../library-sources/library-sources.constants";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import type { LibrarySourceRange } from "../library-sources/library-sources.types";

/**
 * Crawls The Latin Library and stores its HTML pages in `library_sources`.
 */
@Command({
  description: "Run the latin-library command",
  name: "latin-library",
})
@Injectable()
export class LatinLibraryCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly librarySourcesService: LibrarySourcesService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(LatinLibraryCommand.name);

    this.errorLogFilePath =
      this.logger.createTimestampedOutputLogFilePath("latin-library");
  }

  // 🔐 Private Fields

  private readonly concurrency = 5;
  private readonly errorLogFilePath: string;
  private readonly sourceHost = "https://www.thelatinlibrary.com/";

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Fetches and stores every author page and all it links to, one level of
   * links at a time.
   */
  private async crawlAuthor(
    authorUrl: string,
    visited: Set<string>,
    fetched: Set<string>,
  ): Promise<void> {
    const queue: string[] = [];
    const enqueue = (url: string): void => {
      // Normalize URL (strip hash)
      const parsed = new URL(url);
      parsed.hash = "";
      const normalized = parsed.href;

      if (!visited.has(normalized)) {
        visited.add(normalized);
        queue.push(normalized);
      }
    };
    enqueue(authorUrl);

    while (queue.length > 0) {
      await Promise.all(
        queue
          .splice(0, this.concurrency)
          .map(async (url) => this.processQueueUrl(url, fetched, enqueue)),
      );
    }
  }

  /**
   * The page at a URL, stored as it is fetched; one that cannot be fetched
   * keeps its row, whose links are still followed. A page this run already
   * holds reads as empty.
   */
  private async fetchAndStorePage(
    url: URL,
    fetched: Set<string>,
  ): Promise<string> {
    const pagePath = this.getRelativePath(url.href, this.sourceHost);
    if (fetched.has(pagePath)) return "";
    fetched.add(pagePath);

    const html = await this.fetchPage(url);
    if (html === null) {
      return (
        (await this.librarySourcesService.findContent(
          LIBRARY_SOURCES.latinLibrary,
          pagePath,
        )) ?? ""
      );
    }
    await this.storePage(pagePath, html);
    return html;
  }

  /**
   * Fetches a page every author is listed by, and stores it.
   *
   * @throws When it cannot be fetched, as the authors it names would be missed.
   */
  private async fetchListingPage(
    urlString: string,
    fetched: Set<string>,
  ): Promise<string> {
    const url = new URL(urlString, this.sourceHost);
    const html = await this.fetchPage(url);
    if (html === null) {
      throw new Error(`Failed fetching the author listing ${url.href}`);
    }
    const pagePath = this.getRelativePath(url.href, this.sourceHost);
    fetched.add(pagePath);
    await this.storePage(pagePath, html);
    return html;
  }

  /**
   * The page's HTML, or `null` when it cannot be fetched.
   */
  private async fetchPage(url: URL): Promise<null | string> {
    this.logger.info("📥 Downloading", undefined, { url: url.href });
    try {
      const response = await fetch(url.href);
      if (response.ok) return await response.text();
      this.logger.warn("📥 Failed fetching", undefined, { url: url.href });
    } catch (error: unknown) {
      const { logLine } = this.logger.buildErrorLogEntry(url.href, error);
      this.logger.error("📥 Failed downloading", String(error), {
        url: url.href,
      });
      await fs.appendFile(this.errorLogFilePath, logLine);
    }
    return null;
  }

  /**
   * Resolves derived values needed by Latin Library source crawling.
   */
  private getAuthorUrls(indexHtml: string): string[] {
    const $index = cheerio.load(indexHtml);
    cheerioTableParser($index);

    const authorUrls: string[] = [];

    $index("p>table")
      .first()
      .find("a")
      .each((_index, a) => {
        const href = $index(a).attr("href")?.trim();
        if (href && !href.includes("index.html")) {
          authorUrls.push(href);
        }
      });

    return authorUrls;
  }

  /**
   * Resolves derived values needed by Latin Library source crawling.
   */
  private getBaseUrl(urlString: string): string {
    const parsed = new URL(urlString);
    const extension = path.extname(parsed.pathname).toLowerCase();
    let baseUrl = urlString;
    if (!urlString.endsWith("/") && !extension) {
      baseUrl += "/";
    }
    return baseUrl;
  }

  /**
   * Resolves derived values needed by Latin Library source crawling.
   */
  private async getFinalAuthorUrls(
    authorUrls: string[],
    fetched: Set<string>,
  ): Promise<string[]> {
    const categoryHrefs = new Set([
      "christian.html",
      "ius.html",
      "medieval.html",
      "misc.html",
      "neo.html",
    ]);

    const finalAuthorUrls: string[] = [];

    for (const href of authorUrls) {
      if (categoryHrefs.has(href)) {
        await this.processCategoryHref(href, finalAuthorUrls, fetched);
      } else {
        finalAuthorUrls.push(href);
      }
    }

    return finalAuthorUrls;
  }

  /**
   * Resolves derived values needed by Latin Library source crawling.
   */
  private getRelativePath(urlString: string, host: string): string {
    const parsed = new URL(urlString, host);
    let relative = parsed.pathname;
    if (relative.startsWith("/")) relative = relative.slice(1);
    if (!relative) relative = "index.html";
    if (relative.endsWith("/")) relative += "index.html";
    else if (!path.extname(relative)) relative += ".html";
    return path.posix.join(".", relative);
  }

  /**
   * Returns whether the current input should proceed in Latin Library source crawling.
   */
  private isIgnoredLinkFileName(href: string): boolean {
    const ignoredFiles = [
      "index.html",
      "classics.html",
      "medieval.html",
      "neo.html",
      "christian.html",
      "misc.html",
      "ius.html",
    ];
    return ignoredFiles.some((f) => href.includes(f));
  }

  /**
   * Returns whether the current input should proceed in Latin Library source crawling.
   */
  private isIgnoredProtocol(href: string): boolean {
    const normalized = href.toLowerCase();
    return (
      normalized.startsWith("mailto:") ||
      normalized.startsWith("javascript:") ||
      normalized.startsWith("data:") ||
      normalized.startsWith("vbscript:")
    );
  }

  /**
   * Returns whether the current input should proceed in Latin Library source crawling.
   */
  private isInvalidExtension(href: string): boolean {
    const normalizedHref = href.toLowerCase();
    const allowedExtensions = [".html", ".htm", ".shtml"];
    const hasAllowedExtension = allowedExtensions.some((extension) =>
      normalizedHref.endsWith(extension),
    );
    const isDirectory = path.extname(normalizedHref) === "";

    return !hasAllowedExtension && !isDirectory;
  }

  /**
   * Returns whether the current input should proceed in Latin Library source crawling.
   */
  private isParsableHtmlExtension(urlString: string): boolean {
    const parsed = new URL(urlString);
    const extension = path.extname(parsed.pathname).toLowerCase();
    return (
      !extension ||
      extension === ".html" ||
      extension === ".htm" ||
      extension === ".shtml"
    );
  }

  /**
   * Returns whether the current input should proceed in Latin Library source crawling.
   */
  private isSkipPath(nextParsed: URL): boolean {
    const skipPaths = [
      "/ll1/",
      "/ll2/",
      "/caes/",
      "/catullus/",
      "/courses/",
      "/livius/",
      "/sallust/",
      "/satire/",
      "/virgil/",
      "/historians/",
      "/imperialism/",
      "/law/",
      "/about.html",
      "/cred.html",
      "/technical.html",
      "/epubs.html",
    ];
    return skipPaths.some((p) => nextParsed.pathname.startsWith(p));
  }

  /** Each author page's URL, by the path it is stored at. */
  private async listAuthorPages(
    fetched: Set<string>,
  ): Promise<Map<string, string>> {
    const indexHtml = await this.fetchListingPage(this.sourceHost, fetched);
    const hrefs = await this.getFinalAuthorUrls(
      this.getAuthorUrls(indexHtml),
      fetched,
    );
    return new Map(
      hrefs.map((href) => {
        let url = new URL(href, this.sourceHost).href;
        if (!href.endsWith("/") && !path.extname(href)) url += "/";
        return [this.getRelativePath(url, this.sourceHost), url];
      }),
    );
  }

  /**
   * Parses and normalizes inputs for Latin Library source crawling.
   */
  private parseHtmlForLinks(
    html: string,
    baseUrl: string,
    enqueue: (url: string) => void,
  ): void {
    const $ = cheerio.load(html);

    $("a").each((_index, a) => {
      const href = $(a).attr("href")?.trim();
      if (href) {
        this.processLink(href, baseUrl, enqueue);
      }
    });
  }

  /**
   * Processes one workflow step for Latin Library source crawling.
   */
  private async processCategoryHref(
    href: string,
    finalAuthorUrls: string[],
    fetched: Set<string>,
  ): Promise<void> {
    const catHtml = await this.fetchListingPage(href, fetched);
    const $cat = cheerio.load(catHtml);

    $cat("table a").each((_index, a) => {
      let childHref = $cat(a).attr("href")?.trim();

      // Fix malformed link in christian.html
      if (!childHref && $cat(a).text().includes("Biblia Sacra")) {
        childHref = "bible.html";
      }

      if (
        childHref &&
        !childHref.includes("index.html") &&
        !childHref.includes("classics.html")
      ) {
        finalAuthorUrls.push(
          childHref.startsWith("/") ? childHref.slice(1) : childHref,
        );
      }
    });
  }

  /**
   * Processes one workflow step for Latin Library source crawling.
   */
  private processLink(
    href: string,
    baseUrl: string,
    enqueue: (url: string) => void,
  ): void {
    if (this.shouldSkipLink(href)) return;

    const absoluteUrl = new URL(href, baseUrl).href;
    const nextParsed = new URL(absoluteUrl);

    if (nextParsed.hostname === "www.thelatinlibrary.com") {
      if (this.isSkipPath(nextParsed)) {
        return;
      }
      enqueue(absoluteUrl);
    }
  }

  /**
   * Processes one workflow step for Latin Library source crawling.
   */
  private async processQueueUrl(
    urlString: string,
    fetched: Set<string>,
    enqueue: (url: string) => void,
  ): Promise<void> {
    const html = await this.fetchAndStorePage(new URL(urlString), fetched);
    if (!html || !this.isParsableHtmlExtension(urlString)) return;

    try {
      this.parseHtmlForLinks(html, this.getBaseUrl(urlString), enqueue);
    } catch (error: unknown) {
      const { logLine } = this.logger.buildErrorLogEntry(urlString, error);
      this.logger.error("📜 Failed processing", String(error), {
        urlString,
      });
      await fs.appendFile(this.errorLogFilePath, logLine);
    }
  }

  /**
   * Handles an internal workflow step for Latin Library source crawling.
   */
  private shouldSkipLink(href: string): boolean {
    if (this.isIgnoredLinkFileName(href)) return true;
    if (this.isIgnoredProtocol(href)) return true;
    return this.isInvalidExtension(href);
  }

  /** Adds or replaces the page's row, pausing before the next fetch. */
  private async storePage(pagePath: string, html: string): Promise<void> {
    await this.librarySourcesService.save(
      LIBRARY_SOURCES.latinLibrary,
      pagePath,
      html,
    );
    await new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
  }

  // 🌎 Public Methods

  /** Bounds the scrape after this file, so ranges can be scraped side by side. */
  @Option({
    description: "The last author page to scrape",
    flags: "--end <path>",
  })
  parseEnd(end: string): string {
    return end;
  }

  /** Bounds the scrape before this file, so a stopped run continues from it. */
  @Option({
    description: "The first author page to scrape",
    flags: "--start <path>",
  })
  parseStart(start: string): string {
    return start;
  }

  /**
   * Stores the author listing, then everything linked from each author page
   * from `start` to `end`, in path order.
   */
  async run(
    _arguments: string[] = [],
    options: LibrarySourceRange = {},
  ): Promise<void> {
    this.logger.info("🕷️ Starting to scrape The Latin Library", undefined, {
      host: this.sourceHost,
    });

    const fetched = new Set<string>();
    const authorPages = await this.listAuthorPages(fetched);
    const positions = this.librarySourcesService.selectRange(
      [...authorPages.keys()],
      options,
    );
    this.logger.info(
      "🕸️ Queueing author root pages for deep crawl",
      undefined,
      {
        count: positions.length,
      },
    );

    const visited = new Set<string>();
    for (const position of positions) {
      this.logger.info("📍 Reached position", undefined, { position });
      await this.crawlAuthor(
        authorPages.get(position) ?? this.sourceHost,
        visited,
        fetched,
      );
    }

    this.logger.info("🕷️ Scraped The Latin Library");
  }
}
