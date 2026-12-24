import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import * as cheerio from "cheerio";
import { Command, CommandRunner, Option } from "nest-commander";
import { Repository } from "typeorm";

import { WiktionaryPage } from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";

import { StoredTextService } from "../../../stored-text/stored-text.service";
import { LEXICO_INGESTION_BY_ID } from "../../lexico-ingestion.constants";

import { categories } from "./wiktionary.constants";

import type {
  Category,
  CategoryRange,
  Position,
  WiktionaryCommandOptions,
} from "./wiktionary.types";
import type { AnyNode, Element } from "domhandler";

/**
 * Downloads all Latin Wiktionary category pages and stores each article's
 * HTML in `wiktionary_pages`, following pagination until every page in every
 * configured category is exhausted.
 */
@Command({
  description: "Run the wiktionary command",
  name: "wiktionary",
})
@Injectable()
export class WiktionaryCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    @InjectRepository(WiktionaryPage)
    private readonly pageRepository: Repository<WiktionaryPage>,
    private readonly storedTextService: StoredTextService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(WiktionaryCommand.name);

    const outputDirectory = path.join(process.cwd(), "output");
    if (!fs.existsSync(outputDirectory))
      fs.mkdirSync(outputDirectory, { recursive: true });
    this.errorLogFilePath = path.join(
      outputDirectory,
      `wiktionary-${new Date().toISOString().replaceAll(/[:.]/g, "-")}.log`,
    );
  }

  // 🔐 Private Fields

  private readonly errorLogFilePath: string;
  private readonly host = "https://en.wiktionary.org";
  private readonly maximumRetries = 5;
  private readonly maximumRetryDelayMilliseconds = 60_000;
  private readonly requestDelayMilliseconds = 500;
  private readonly requestHeaders = {
    "User-Agent":
      "lexico-cli/0.0.1 (https://github.com/organizzolini/codebase; Latin dictionary ingestion)",
  };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Fetch category page for Wiktionary ingestion.
   */
  private async fetchCategoryPage(
    urlPath: string,
  ): Promise<cheerio.CheerioAPI> {
    const response = await this.fetchWithRetry(this.host + urlPath);
    if (!response.ok)
      throw new Error(
        `HTTP ${response.status.toString()} ${response.statusText}`,
      );
    const html = await response.text();
    return cheerio.load(html);
  }

  /**
   * Fetch with retry for Wiktionary ingestion.
   */
  private async fetchWithRetry(
    url: string,
    retries = this.maximumRetries,
  ): Promise<Response> {
    for (let attempt = 0; attempt <= retries; attempt++) {
      const response = await fetch(url, { headers: this.requestHeaders });

      if (response.status !== 429) return response;

      const retryAfter = response.headers.get("Retry-After");
      const backoffMilliseconds = Math.min(
        retryAfter ? Number(retryAfter) * 1000 : 1000 * 2 ** attempt,
        this.maximumRetryDelayMilliseconds,
      );

      this.logger.warn(`⏳ Waiting after a rate limit`, undefined, {
        attempt,
        backoffMilliseconds,
        retries,
      });
      await new Promise((resolve) => {
        setTimeout(resolve, backoffMilliseconds);
      });
    }

    this.logger.warn("🚫 Exhausted retries after a rate limit", undefined, {
      retries,
      url,
    });

    // Final attempt — let caller handle non-ok response
    return fetch(url, { headers: this.requestHeaders });
  }

  /**
   * Handle category error for Wiktionary ingestion.
   */
  private handleCategoryError(
    category: Category,
    urlPath: string,
    error: unknown,
  ): void {
    const errorMessage =
      error instanceof Error ? error.stack || error.message : String(error);
    this.logger.error("🌐 Failed ingesting category", errorMessage, {
      category,
      url: `${this.host}${urlPath}`,
    });
    fs.appendFileSync(
      this.errorLogFilePath,
      `[${new Date().toISOString()}] category ${category}: ${errorMessage}\n`,
    );
  }

  /**
   * Ingests category in the Wiktionary ingestion pipeline.
   */
  private async ingestCategory(
    category: Category = "lemma",
    startPath?: string,
    endLemma?: string,
  ): Promise<void> {
    this.logger.info("🗂️ Ingesting category", undefined, { category });
    let urlPath: string =
      startPath ??
      `/w/index.php?title=Category:${categories[category]}&pagefrom=a`;

    try {
      while (urlPath) {
        this.logger.info("📄 Ingesting page", undefined, {
          url: `${this.host}${urlPath}`,
        });
        const $ = await this.fetchCategoryPage(urlPath);
        const isPastEnd = await this.ingestListedWords($, category, endLemma);

        urlPath = isPastEnd
          ? ""
          : ($('a:contains("next page")').eq(0).attr("href") ?? "");

        this.logger.info("📄 Ingested page", undefined, {
          url: `${this.host}${urlPath}`,
        });
      }
      this.logger.info("🗂️ Ingested category", undefined, { category });
    } catch (error: unknown) {
      this.handleCategoryError(category, urlPath, error);
      // Later categories would log positions past this gap, so the run stops here.
      throw error;
    }
  }

  /** Ingests the words one listing page names, and says whether it reached the end bound. */
  private async ingestListedWords(
    $: cheerio.CheerioAPI,
    category: Category,
    endLemma: string | undefined,
  ): Promise<boolean> {
    for (const a of $(
      "#mw-pages div.mw-category > div.mw-category-group > ul > li a",
    )) {
      if (this.isPastEnd($(a).text(), endLemma)) return true;
      await this.processWiktionaryCategoryLink(a, $, category);
    }
    return false;
  }

  /**
   * Ingests word in the Wiktionary ingestion pipeline.
   */
  private async ingestWord(
    word: string,
    urlPath: string,
    category: string,
  ): Promise<void> {
    let resolvedUrlPath = urlPath;
    if (!resolvedUrlPath.includes("#Latin")) resolvedUrlPath += "#Latin";
    const href = `${this.host}${resolvedUrlPath}`;

    this.logger.info("💬 Ingesting word", undefined, { word });

    if (href.includes("/w/index.php")) {
      this.logger.warn("🌐 Missing wiktionary page for word", undefined, {
        word,
      });
      return;
    }

    const parsed = await this.parseLatinSection(href);
    if (!parsed) {
      this.logger.warn("🌐 Missing latin entry for word", undefined, { word });
      return;
    }

    await this.saveWiktionaryPage(
      { category, href, word },
      parsed.section,
      parsed.$,
    );
  }

  /** Whether text is a category key. */
  private isCategory(key: string): key is Category {
    return Object.hasOwn(categories, key);
  }

  /**
   * Whether a category entry sorts after the last lemma of a bounded scrape.
   */
  private isPastEnd(word: string, endLemma: string | undefined): boolean {
    return (
      endLemma !== undefined &&
      /^[A-Za-z][A-Za-z .'-]*$/.test(word) &&
      !word.includes("/") &&
      !/(Reconstruction:)|(Appendix:)/i.test(word) &&
      word.toLowerCase() > endLemma
    );
  }

  /**
   * Parses latin section during Wiktionary ingestion.
   */
  private async parseLatinSection(href: string): Promise<null | {
    $: cheerio.CheerioAPI;
    section: cheerio.Cheerio<AnyNode>;
  }> {
    const response = await this.fetchWithRetry(href);
    if (!response.ok)
      throw new Error(
        `HTTP ${response.status.toString()} ${response.statusText}`,
      );
    // Before parsing, which would turn some into U+FFFD instead.
    const html = this.storedTextService.stripNulCharacters(
      await response.text(),
    );
    const $ = cheerio.load(html);
    const section = $("#Latin")
      .parent()
      .nextUntil(".mw-heading.mw-heading2, hr");
    if (section.length === 0) return null;
    return { $, section };
  }

  /**
   * Reads a `--start` or `--end`: `<category>/<word>`, or a word alone, which
   * bounds every category.
   *
   * @throws When the category is not one of `categories`.
   */
  private parsePosition(position: string): Position {
    const separator = position.indexOf("/");
    if (separator === -1) return { word: position };

    const category = position.slice(0, separator);
    if (!this.isCategory(category)) {
      throw new Error(
        `Unknown category "${category}" in position "${position}"`,
      );
    }
    return { category, word: position.slice(separator + 1) };
  }

  /**
   * The categories a range reads, in order, each with the words that bound it: a
   * position naming a category bounds that one alone.
   */
  private planRanges(from?: Position, to?: Position): CategoryRange[] {
    const all = Object.keys(categories).filter((key) => this.isCategory(key));
    const first = from?.category ? all.indexOf(from.category) : 0;
    const last = to?.category ? all.indexOf(to.category) : all.length - 1;
    const wordFor = (
      position: Position | undefined,
      category: Category,
    ): string | undefined =>
      !position?.category || position.category === category
        ? position?.word
        : undefined;

    return all.slice(first, last + 1).map((category) => ({
      category,
      endWord: wordFor(to, category),
      startWord: wordFor(from, category),
    }));
  }

  /**
   * Processes wiktionary category link during Wiktionary ingestion.
   */
  private async processWiktionaryCategoryLink(
    a: Element,
    $: cheerio.CheerioAPI,
    category: string,
  ): Promise<void> {
    const word = $(a).text();
    const href = $(a).attr("href") ?? "";
    if (/(Reconstruction:)|(Appendix:)/gi.test(word)) return;
    if (word.includes("/")) return;
    this.logger.info("📍 Reached position", undefined, {
      position: `${category}/${word}`,
    });
    try {
      await this.ingestWord(word, href, category);
      await new Promise((resolve) => {
        setTimeout(resolve, this.requestDelayMilliseconds);
      });
    } catch (wordError: unknown) {
      const errorMessage =
        wordError instanceof Error
          ? wordError.stack || wordError.message
          : String(wordError);
      this.logger.error("🔤 Failed ingesting word", String(wordError), {
        word,
      });
      fs.appendFileSync(
        this.errorLogFilePath,
        `[${new Date().toISOString()}] ${word}: ${errorMessage}\n`,
      );
    }
  }

  /**
   * Adds the word's page, or replaces the one stored.
   */
  private async saveWiktionaryPage(
    page: Pick<WiktionaryPage, "category" | "href" | "word">,
    section: cheerio.Cheerio<AnyNode>,
    $: cheerio.CheerioAPI,
  ): Promise<void> {
    await this.pageRepository.upsert(
      {
        ...page,
        createdBy: LEXICO_INGESTION_BY_ID,
        html: `<div class="${page.word}">${$.html(section)}</div>`,
        updatedBy: LEXICO_INGESTION_BY_ID,
      },
      { conflictPaths: ["word"], skipUpdateIfNoValuesChanged: true },
    );
    this.logger.info("💬 Ingested word", undefined, { word: page.word });
  }

  // 🌎 Public Methods

  /**
   * Scrapes every Latin category into `wiktionary_pages`, from `start` to `end`
   * when given, both `<category>/<word>` or a word alone.
   */
  async ingestWiktionary(start?: string, end?: string): Promise<void> {
    const from = start ? this.parsePosition(start) : undefined;
    const to = end ? this.parsePosition(end) : undefined;
    this.logger.info("🌐 Ingesting wiktionary");

    for (const { category, endWord, startWord } of this.planRanges(from, to)) {
      await this.ingestCategory(
        category,
        startWord
          ? `/w/index.php?title=Category:${categories[category]}&pagefrom=${encodeURIComponent(startWord)}`
          : undefined,
        endWord?.toLowerCase(),
      );
    }
    this.logger.info("🌐 Ingested wiktionary");
  }

  /** Bounds the scrape after this position, so ranges can be scraped side by side. */
  @Option({
    description: "The last position to scrape: <category>/<word>, or a word",
    flags: "--end [position]",
  })
  parseEnd(end: string): string {
    return end;
  }

  /** Bounds the scrape before this position, so a stopped run continues from it. */
  @Option({
    description: "The first position to scrape: <category>/<word>, or a word",
    flags: "--start [position]",
  })
  parseStart(start: string): string {
    return start;
  }

  /** Runs the Wiktionary ingestion pipeline. */
  async run(
    _arguments: string[] = [],
    options: WiktionaryCommandOptions = {},
  ): Promise<void> {
    await this.ingestWiktionary(options.start, options.end);
  }
}
