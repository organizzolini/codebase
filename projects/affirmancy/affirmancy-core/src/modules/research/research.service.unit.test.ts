import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SEARXNG_RESULT_COUNT } from "./modules/searxng/searxng.constants";
import { SearxngService } from "./modules/searxng/searxng.service";
import { SourceDownloadService } from "./modules/source-download/source-download.service";
import { SourceExtractionService } from "./modules/source-extraction/source-extraction.service";
import {
  RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE,
  RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE,
  RESEARCH_SOURCE_SEPARATOR,
} from "./research.constants";
import { ResearchService } from "./research.service";

import type { ResearchSource } from "./research.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = {
  mocks: [SearxngService, SourceDownloadService, SourceExtractionService],
};

const QUERY = '"The Fool" tarot card meaning';

interface Built {
  extractor: DeepMocked<SourceExtractionService>;
  logger: Awaited<ReturnType<typeof buildTestingModule>>["logger"];
  searxng: DeepMocked<SearxngService>;
  service: ResearchService;
  sourceDownload: DeepMocked<SourceDownloadService>;
}

interface StagedPage {
  /** Read by the search, but never downloaded: an earlier result is the same page. */
  duplicate?: true;
  extractedTitle?: string;
  /** The download is skipped, so nothing is extracted. */
  skipped?: true;
  text?: string | undefined;
  title?: string;
  url: string;
}

async function build(): Promise<Built> {
  const { instance, logger, mock } = await buildTestingModule(
    ResearchService,
    moduleOptions,
  );
  const extractor = Object.assign(mock(SourceExtractionService), {
    name: "readability",
  });

  return {
    extractor,
    logger,
    searxng: mock(SearxngService),
    service: instance,
    sourceDownload: mock(SourceDownloadService),
  };
}

/** Prose long enough to pass the short-page rule. */
function prose(label: string, length = 400): string {
  return `${label} `
    .repeat(Math.ceil(length / (label.length + 1)))
    .slice(0, length);
}

/**
 * Stages one search result per page. Downloads and extractions resolve in the
 * order the service asks, which is the order of the results.
 */
function stagePages(built: Built, pages: readonly StagedPage[]): void {
  built.searxng.search.mockResolvedValue(
    pages.map((page, index) => ({
      position: index + 1,
      title: page.title ?? "",
      url: page.url,
    })),
  );

  for (const page of pages.filter(
    (candidate) => candidate.duplicate !== true,
  )) {
    built.sourceDownload.download.mockResolvedValueOnce(
      page.skipped === true ? undefined : `<html>${page.url}</html>`,
    );

    if (page.skipped !== true) {
      built.extractor.extract.mockResolvedValueOnce(
        page.text === undefined
          ? undefined
          : { text: page.text, title: page.extractedTitle ?? "" },
      );
    }
  }
}

describe(ResearchService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ResearchService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ResearchService);
  });

  describe("requireSearxng", () => {
    it("passes when the search server answers", async () => {
      const built = await build();
      built.searxng.requireReachable.mockResolvedValue(undefined);

      await expect(built.service.requireSearxng()).resolves.toBeUndefined();
    });

    it("lets the search server's failure through", async () => {
      const built = await build();
      built.searxng.requireReachable.mockRejectedValue(
        new Error("SearxNG is not reachable"),
      );

      await expect(built.service.requireSearxng()).rejects.toThrow(
        "SearxNG is not reachable",
      );
    });
  });

  describe("gatherSources", () => {
    it("returns each page's extracted text in the order of the results", async () => {
      const built = await build();
      stagePages(built, [
        { text: prose("first"), title: "First page", url: "https://a.test/1" },
        {
          text: prose("second"),
          title: "Second page",
          url: "https://b.test/2",
        },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(built.searxng.search).toHaveBeenCalledWith(QUERY);
      expect(sources).toStrictEqual<ResearchSource[]>([
        {
          extractor: "readability",
          position: 1,
          text: prose("first"),
          title: "First page",
          url: "https://a.test/1",
        },
        {
          extractor: "readability",
          position: 2,
          text: prose("second"),
          title: "Second page",
          url: "https://b.test/2",
        },
      ]);
    });

    it("keeps the result's place when an earlier page was skipped", async () => {
      const built = await build();
      stagePages(built, [
        { text: undefined, url: "https://a.test/1" },
        { text: prose("kept"), title: "Kept", url: "https://b.test/2" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.position)).toStrictEqual([2]);
    });

    it("titles a page with the search title, else its own, else its address", async () => {
      const built = await build();
      stagePages(built, [
        {
          extractedTitle: "Own",
          text: prose("a"),
          title: "  Searched  ",
          url: "https://a.test/1",
        },
        {
          extractedTitle: "Own",
          text: prose("b"),
          title: "  ",
          url: "https://a.test/2",
        },
        { text: prose("c"), title: "", url: "https://a.test/3" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.title)).toStrictEqual([
        "Searched",
        "Own",
        "https://a.test/3",
      ]);
    });

    it("cuts a source to 32,000 characters and says so", async () => {
      const built = await build();
      stagePages(built, [
        {
          text: "x".repeat(RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE + 500),
          title: "Long",
          url: "https://a.test/1",
        },
      ]);

      const [source] = await built.service.gatherSources(QUERY);

      expect(RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE).toBe(32_000);
      expect(source?.text).toHaveLength(32_000);
      expect(built.logger.log).toHaveBeenCalledWith(
        '✂️ Truncated source 1 "Long" to 32000 characters: https://a.test/1',
      );
    });

    it("leaves a source at the limit as it is", async () => {
      const built = await build();
      stagePages(built, [
        {
          text: "x".repeat(RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE),
          url: "https://a.test/1",
        },
      ]);

      const [source] = await built.service.gatherSources(QUERY);

      expect(source?.text).toHaveLength(32_000);
      expect(built.logger.log).not.toHaveBeenCalled();
    });

    it("skips a page the downloader skipped", async () => {
      const built = await build();
      stagePages(built, [
        { skipped: true, title: "Blocked", url: "https://a.test/1" },
        { text: prose("open"), title: "Open", url: "https://b.test/2" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.url)).toStrictEqual([
        "https://b.test/2",
      ]);
      expect(built.extractor.extract).toHaveBeenCalledTimes(1);
    });

    it("skips a page with no extractable text, with a warning", async () => {
      const built = await build();
      stagePages(built, [
        { text: undefined, url: "https://a.test/1" },
        { text: prose("kept"), url: "https://b.test/2" },
      ]);

      await built.service.gatherSources(QUERY);

      expect(built.logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped https://a.test/1: no text could be extracted",
      );
    });

    it("skips a page whose text is too short to be a source, with a warning", async () => {
      const built = await build();
      stagePages(built, [
        {
          text: "x".repeat(RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE - 1),
          url: "https://a.test/1",
        },
        {
          text: "x".repeat(RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE),
          url: "https://b.test/2",
        },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE).toBe(200);
      expect(sources.map((source) => source.url)).toStrictEqual([
        "https://b.test/2",
      ]);
      expect(built.logger.warn).toHaveBeenCalledWith(
        `⚠️ Skipped https://a.test/1: only ${RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE - 1} characters of text`,
      );
    });

    it("skips a result whose address it already has, tracking and all", async () => {
      const built = await build();
      stagePages(built, [
        { text: prose("a"), url: "https://a.test/page" },
        {
          duplicate: true,
          text: prose("b"),
          url: "https://a.test/page/?srsltid=abc&utm_source=x#top",
        },
        { text: prose("c"), url: "https://a.test/page?section=2" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.position)).toStrictEqual([1, 3]);
      expect(built.sourceDownload.download).toHaveBeenCalledTimes(2);
      expect(built.logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped https://a.test/page/?srsltid=abc&utm_source=x#top: the same page as result 1",
      );
    });

    it("compares an address that cannot be parsed as it was written", async () => {
      const built = await build();
      stagePages(built, [
        { text: prose("a"), url: "not a url" },
        { duplicate: true, text: prose("b"), url: "not a url" },
        { text: prose("c"), url: "not a url#top" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.position)).toStrictEqual([1, 3]);
    });

    it("drops the fragment, the tracking parameters and a trailing slash: the address becomes https://a.test/page", async () => {
      const built = await build();
      stagePages(built, [
        {
          text: prose("a"),
          url: "https://a.test/page/?srsltid=abc&utm_source=x#top",
        },
        { duplicate: true, text: prose("b"), url: "https://a.test/page" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.position)).toStrictEqual([1]);
      expect(built.logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped https://a.test/page: the same page as result 1",
      );
    });

    it("keeps the parameters that name the page: the address becomes https://a.test/page?section=2", async () => {
      const built = await build();
      stagePages(built, [
        {
          text: prose("a"),
          url: "https://a.test/page?section=2&utm_medium=y",
        },
        {
          duplicate: true,
          text: prose("b"),
          url: "https://a.test/page?section=2",
        },
        { text: prose("c"), url: "https://a.test/page" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.position)).toStrictEqual([1, 3]);
      expect(built.logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped https://a.test/page?section=2: the same page as result 1",
      );
    });

    it("keeps the root path: with and without its slash the address becomes https://a.test/", async () => {
      const built = await build();
      stagePages(built, [
        { text: prose("a"), url: "https://a.test/" },
        { duplicate: true, text: prose("b"), url: "https://a.test" },
        {
          duplicate: true,
          text: prose("c"),
          url: "https://a.test/?utm_source=x#top",
        },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.position)).toStrictEqual([1]);
    });

    it("compares an address that is not a URL as it was written", async () => {
      const built = await build();
      stagePages(built, [
        { text: prose("a"), url: "not a url" },
        { duplicate: true, text: prose("b"), url: "not a url" },
        { text: prose("c"), url: "not a url#top" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.position)).toStrictEqual([1, 3]);
      expect(built.logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped not a url: the same page as result 1",
      );
    });

    it("skips a page whose text matches an earlier page", async () => {
      const built = await build();
      stagePages(built, [
        { text: prose("same"), url: "https://a.test/1" },
        { text: prose("same"), url: "https://b.test/2" },
      ]);

      const sources = await built.service.gatherSources(QUERY);

      expect(sources.map((source) => source.url)).toStrictEqual([
        "https://a.test/1",
      ]);
      expect(built.logger.warn).toHaveBeenCalledWith(
        "⚠️ Skipped https://b.test/2: the same text as result 1",
      );
    });

    it("never gathers more characters than twelve capped sources hold", async () => {
      const built = await build();
      const pages = Array.from({ length: 12 }, (_unused, index) => ({
        text: `${index}${"y".repeat(RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE * 2)}`,
        url: `https://a.test/${index}`,
      }));
      stagePages(built, pages);

      const sources = await built.service.gatherSources(QUERY);

      expect(SEARXNG_RESULT_COUNT).toBe(12);
      expect(
        sources.reduce((total, source) => total + source.text.length, 0),
      ).toBe(12 * 32_000);
    });

    it("fails when no page could be read", async () => {
      const built = await build();
      stagePages(built, [{ text: undefined, url: "https://a.test/1" }]);

      await expect(built.service.gatherSources(QUERY)).rejects.toThrow(
        `No content could be extracted for query: ${QUERY}`,
      );
    });

    it("fails when the search found nothing", async () => {
      const built = await build();
      built.searxng.search.mockResolvedValue([]);

      await expect(built.service.gatherSources(QUERY)).rejects.toThrow(
        `No content could be extracted for query: ${QUERY}`,
      );
    });
  });

  describe("renderSources", () => {
    it("writes each source as the Python pipeline did and joins them with rules", async () => {
      const { service } = await build();
      const sources: ResearchSource[] = [
        {
          extractor: "readability",
          position: 1,
          text: "Body one",
          title: "One",
          url: "https://a.test/1",
        },
        {
          extractor: "readability",
          position: 3,
          text: "Body three",
          title: "Three",
          url: "https://c.test/3",
        },
      ];

      expect(service.renderSources(sources)).toBe(
        [
          "## Search Result 1: One\n\n**Source:** [https://a.test/1](https://a.test/1)\n\nBody one",
          "## Search Result 3: Three\n\n**Source:** [https://c.test/3](https://c.test/3)\n\nBody three",
        ].join(RESEARCH_SOURCE_SEPARATOR),
      );
      expect(RESEARCH_SOURCE_SEPARATOR).toBe("\n\n---\n\n");
    });

    it("renders no sources as an empty document", async () => {
      const { service } = await build();

      expect(service.renderSources([])).toBe("");
    });
  });

  it("sets logger context", async () => {
    await expectLoggerContext(ResearchService, moduleOptions);
  });
});
