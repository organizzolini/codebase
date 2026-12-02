import { Inject, Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { SearxngService } from "../searxng/searxng.service";
import { SourceDownloadService } from "../source-download/source-download.service";
import { SOURCE_EXTRACTOR } from "../source-extraction/source-extraction.constants";

import {
  NoSourcesError,
  RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE,
  RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE,
  RESEARCH_SOURCE_SEPARATOR,
} from "./research.constants";
import { normalizeAddress } from "./research.utilities";

import type { SearxngResult } from "../searxng/searxng.types";
import type {
  ExtractedSource,
  SourceExtractor,
} from "../source-extraction/source-extraction.types";
import type { ResearchSource } from "./research.types";

/**
 * Researches a query: searches SearxNG, downloads each result, extracts its
 * text, and keeps what is worth giving a model. Replaces the Python pipeline's
 * `search_sources` step; persisting the sources is the graph's job.
 */
@Injectable()
export class ResearchService {
  // 🏗 Dependency Injection

  constructor(
    private readonly searxng: SearxngService,
    private readonly sourceDownload: SourceDownloadService,
    @Inject(SOURCE_EXTRACTOR) private readonly extractor: SourceExtractor,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(ResearchService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Downloads a result and extracts its text; `undefined` when either step
   * gave nothing, the download having logged why.
   */
  private async extractResult(
    result: SearxngResult,
  ): Promise<ExtractedSource | undefined> {
    const html = await this.sourceDownload.download(result.url);

    if (html === undefined) {
      return undefined;
    }

    const extracted = await this.extractor.extract({ html, url: result.url });

    if (extracted === undefined) {
      this.logger.warn(`⚠️ Skipped ${result.url}: no text could be extracted`);
    }

    return extracted;
  }

  /** The results that are not an earlier result's page again. */
  private firstOfEachAddress(
    results: readonly SearxngResult[],
  ): SearxngResult[] {
    const positionsByAddress = new Map<string, number>();

    return results.filter((result) => {
      const address = normalizeAddress(result.url);
      const earlier = positionsByAddress.get(address);

      if (earlier === undefined) {
        positionsByAddress.set(address, result.position);

        return true;
      }

      this.logger.warn(
        `⚠️ Skipped ${result.url}: the same page as result ${earlier}`,
      );

      return false;
    });
  }

  /** Why the text is not a source, or `undefined` when it is one. */
  private problemWith(
    text: string,
    positionsByText: ReadonlyMap<string, number>,
  ): string | undefined {
    if (text.length < RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE) {
      return `only ${text.length} characters of text`;
    }

    const earlier = positionsByText.get(text);

    return earlier === undefined
      ? undefined
      : `the same text as result ${earlier}`;
  }

  /** Keeps the extracted pages worth giving a model, in result order. */
  private selectSources(
    results: readonly SearxngResult[],
    extracted: readonly (ExtractedSource | undefined)[],
  ): ResearchSource[] {
    const positionsByText = new Map<string, number>();
    const sources: ResearchSource[] = [];

    for (const [index, result] of results.entries()) {
      const page = extracted[index];

      if (page === undefined) {
        continue;
      }

      const problem = this.problemWith(page.text, positionsByText);

      if (problem !== undefined) {
        this.logger.warn(`⚠️ Skipped ${result.url}: ${problem}`);
        continue;
      }

      positionsByText.set(page.text, result.position);
      sources.push({
        extractor: this.extractor.name,
        position: result.position,
        text: this.truncate(page.text, result),
        title: result.title.trim() || page.title || result.url,
        url: result.url,
      });
    }

    return sources;
  }

  /** Cuts the text to the per-source limit, saying so when it cuts. */
  private truncate(text: string, result: SearxngResult): string {
    if (text.length <= RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE) {
      return text;
    }

    this.logger.log(
      `✂️ Truncated source ${result.position} "${result.title}" to ${RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE} characters: ${result.url}`,
    );

    return text.slice(0, RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE);
  }

  // 🌎 Public Methods

  /**
   * Returns the readable pages among the query's first twelve results, in
   * result order, each cut to 32,000 characters: at most 384,000 characters.
   * A page that cannot be downloaded or read, has under 200 characters, or
   * repeats an earlier result is skipped with a warning. Fails when nothing is
   * left.
   */
  async gatherSources(query: string): Promise<ResearchSource[]> {
    const results = this.firstOfEachAddress(await this.searxng.search(query));
    const extracted = await Promise.all(
      results.map(async (result) => this.extractResult(result)),
    );
    const sources = this.selectSources(results, extracted);

    if (sources.length === 0) {
      throw new NoSourcesError(query);
    }

    return sources;
  }

  /** Writes the sources as the Python pipeline did, for the prompts' `sources` input. */
  renderSources(sources: readonly ResearchSource[]): string {
    return sources
      .map(
        (source) =>
          `## Search Result ${source.position}: ${source.title}\n\n**Source:** [${source.url}](${source.url})\n\n${source.text}`,
      )
      .join(RESEARCH_SOURCE_SEPARATOR);
  }

  /**
   * Fails with an error that names `nx run infrastructure:searxng:up` unless
   * SearxNG answers. Call it before a run starts.
   */
  async requireSearxng(): Promise<void> {
    await this.searxng.requireReachable();
  }
}
