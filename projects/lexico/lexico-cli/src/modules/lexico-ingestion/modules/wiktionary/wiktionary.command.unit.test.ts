import * as cheerio from "cheerio";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { stubFetch } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { StoredTextService } from "../../../stored-text/stored-text.service";
import { WiktionaryPagesService } from "../wiktionary-pages/wiktionary-pages.service";

import { WiktionaryCommand } from "./wiktionary.command";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { AnyNode, Element } from "domhandler";

describe(WiktionaryCommand, () => {
  let command: WiktionaryCommand;
  const pagesService = { save: vi.fn<() => Promise<void>>() };
  const providers = [
    StoredTextService,
    { provide: WiktionaryPagesService, useValue: pagesService },
    IngestionRunService,
  ];
  let logger: BuiltTestingModule<WiktionaryCommand>["logger"];

  beforeAll(async () => {
    const built = await buildTestingModule(WiktionaryCommand, { providers });

    command = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    resetCommandTestHarness();
  });

  const getRequiredElement = (element: Element | undefined): Element => {
    if (!element) {
      throw new Error("Expected anchor element");
    }

    return element;
  };

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WiktionaryCommand, {
      providers,
    });

    expect(instance).toBeInstanceOf(WiktionaryCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(WiktionaryCommand, { providers });
  });

  it("should save the word's page with its html", async () => {
    const $ = cheerio.load('<div id="Latin"><p>latin content</p></div>');

    await (
      command as unknown as {
        saveWiktionaryPage: (
          page: { category: string; href: string; word: string },
          section: cheerio.Cheerio<AnyNode>,
          cheerioApi: cheerio.CheerioAPI,
        ) => Promise<void>;
      }
    ).saveWiktionaryPage(
      { category: "lemma", href: "/wiki/amo#Latin", word: "Amo" },
      $("#Latin"),
      $,
    );

    expect(pagesService.save).toHaveBeenCalledExactlyOnceWith({
      category: "lemma",
      href: "/wiki/amo#Latin",
      html: '<div class="Amo"><div id="Latin"><p>latin content</p></div></div>',
      word: "Amo",
    });
    expect(logger.info).toHaveBeenCalledWith("💬 Ingested word", undefined, {
      word: "Amo",
    });
  });

  it("should skip reconstruction and appendix links", async () => {
    const ingestWordSpy = vi.spyOn(
      command as unknown as {
        ingestWord: (
          word: string,
          urlPath: string,
          category: string,
        ) => Promise<void>;
      },
      "ingestWord",
    );

    const $ = cheerio.load(
      '<a href="/wiki/Reconstruction:foo">Reconstruction:Foo</a>',
    );
    const a = getRequiredElement($("a").get(0));

    await (
      command as unknown as {
        processWiktionaryCategoryLink: (
          element: Element,
          cheerioApi: cheerio.CheerioAPI,
          category: string,
        ) => Promise<void>;
      }
    ).processWiktionaryCategoryLink(a, $, "lemma");

    expect(ingestWordSpy).not.toHaveBeenCalled();
  });

  it("should skip links with slash in word", async () => {
    const ingestWordSpy = vi.spyOn(
      command as unknown as {
        ingestWord: (
          word: string,
          urlPath: string,
          category: string,
        ) => Promise<void>;
      },
      "ingestWord",
    );

    const $ = cheerio.load('<a href="/wiki/amo">am/o</a>');
    const a = getRequiredElement($("a").get(0));

    await (
      command as unknown as {
        processWiktionaryCategoryLink: (
          element: Element,
          cheerioApi: cheerio.CheerioAPI,
          category: string,
        ) => Promise<void>;
      }
    ).processWiktionaryCategoryLink(a, $, "lemma");

    expect(ingestWordSpy).not.toHaveBeenCalled();
  });

  it("should warn when href points to index page", async () => {
    await (
      command as unknown as {
        ingestWord: (
          word: string,
          urlPath: string,
          category: string,
        ) => Promise<void>;
      }
    ).ingestWord("amo", "/w/index.php?title=amo", "lemma");

    expect(logger.warn).toHaveBeenCalledWith(
      "🌐 Missing wiktionary page for word",
      undefined,
      {
        word: "amo",
      },
    );
  });

  it("should warn when latin section is missing", async () => {
    vi.spyOn(
      command as unknown as {
        parseLatinSection: (href: string) => Promise<null | {
          $: cheerio.CheerioAPI;
          section: cheerio.Cheerio<AnyNode>;
        }>;
      },
      "parseLatinSection",
    ).mockResolvedValue(null);

    await (
      command as unknown as {
        ingestWord: (
          word: string,
          urlPath: string,
          category: string,
        ) => Promise<void>;
      }
    ).ingestWord("amo", "/wiki/amo", "lemma");

    expect(logger.warn).toHaveBeenCalledWith(
      "🌐 Missing latin entry for word",
      undefined,
      {
        word: "amo",
      },
    );
  });

  it("should save entry when latin section exists", async () => {
    const $ = cheerio.load('<div id="Latin"><p>latin content</p></div>');
    const saveWiktionaryPageSpy = vi.spyOn(
      command as unknown as {
        saveWiktionaryPage: (
          entry: { category: string; href: string; word: string },
          section: cheerio.Cheerio<AnyNode>,
          cheerioApi: cheerio.CheerioAPI,
        ) => void;
      },
      "saveWiktionaryPage",
    );

    vi.spyOn(
      command as unknown as {
        parseLatinSection: (href: string) => Promise<null | {
          $: cheerio.CheerioAPI;
          section: cheerio.Cheerio<AnyNode>;
        }>;
      },
      "parseLatinSection",
    ).mockResolvedValue({ $, section: $("#Latin") });

    await (
      command as unknown as {
        ingestWord: (
          word: string,
          urlPath: string,
          category: string,
        ) => Promise<void>;
      }
    ).ingestWord("amo", "/wiki/amo", "lemma");

    expect(saveWiktionaryPageSpy).toHaveBeenCalledTimes(1);
  });

  it("should identify itself with a user agent when fetching", async () => {
    const fetchMock = stubFetch(new Response("ok"));

    await (
      command as unknown as {
        fetchWithRetry: (url: string, retries: number) => Promise<Response>;
      }
    ).fetchWithRetry("https://example.com", 2);

    expect(fetchMock).toHaveBeenCalledWith("https://example.com", {
      headers: { "User-Agent": expect.stringContaining("lexico-cli") },
    });
  });

  it("should return non-429 response immediately in retry fetch", async () => {
    stubFetch(new Response(null, { status: 200 }));

    const response = await (
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ status: number }>;
      }
    ).fetchWithRetry("https://example.com", 2);

    expect(response.status).toBe(200);
  });

  it("should throw when category page response is not ok", async () => {
    vi.spyOn(
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ ok: boolean; status: number; statusText: string }>;
      },
      "fetchWithRetry",
    ).mockResolvedValue({
      ok: false,
      status: 500,
      statusText: "Internal Server Error",
    });

    await expect(
      (
        command as unknown as {
          fetchCategoryPage: (urlPath: string) => Promise<cheerio.CheerioAPI>;
        }
      ).fetchCategoryPage("/wiki/start"),
    ).rejects.toThrow("HTTP 500 Internal Server Error");
  });

  it("should parse and return category page html when response is ok", async () => {
    vi.spyOn(
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ ok: boolean; text: () => Promise<string> }>;
      },
      "fetchWithRetry",
    ).mockResolvedValue({
      ok: true,
      text: async () =>
        await Promise.resolve(
          '<div id="mw-pages"><div class="mw-category"></div></div>',
        ),
    });

    const page = await (
      command as unknown as {
        fetchCategoryPage: (urlPath: string) => Promise<cheerio.CheerioAPI>;
      }
    ).fetchCategoryPage("/wiki/start");

    expect(page("#mw-pages")).toHaveLength(1);
  });

  it("should retry after rate limit and then return success response", async () => {
    vi.useFakeTimers();
    const fetchMock = stubFetch(
      new Response(null, { headers: { "Retry-After": "0" }, status: 429 }),
      new Response(null, { status: 200 }),
    );

    const responsePromise = (
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ status: number }>;
      }
    ).fetchWithRetry("https://example.com", 2);

    await vi.advanceTimersByTimeAsync(1);
    const response = await responsePromise;

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    vi.useRealTimers();
  });

  it("should perform final fetch when retries are exhausted", async () => {
    vi.useFakeTimers();
    const fetchMock = stubFetch(
      new Response(null, { status: 429 }),
      new Response(null, { status: 429 }),
      new Response(null, { status: 429 }),
    );

    const responsePromise = (
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ status: number }>;
      }
    ).fetchWithRetry("https://example.com", 1);

    await vi.runAllTimersAsync();
    const response = await responsePromise;

    expect(response.status).toBe(429);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(logger.warn).toHaveBeenCalledTimes(3);
    expect(logger.warn).toHaveBeenCalledWith(
      "🚫 Exhausted retries after a rate limit",
      undefined,
      {
        retries: 1,
        url: "https://example.com",
      },
    );

    vi.useRealTimers();
  });

  it("should honor Retry-After and cap delay at maximum retry delay", async () => {
    vi.useFakeTimers();
    stubFetch(
      new Response(null, { headers: { "Retry-After": "120" }, status: 429 }),
      new Response(null, { status: 200 }),
    );

    const responsePromise = (
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ status: number }>;
      }
    ).fetchWithRetry("https://example.com", 1);

    await vi.advanceTimersByTimeAsync(60_000);
    const response = await responsePromise;

    expect(response.status).toBe(200);
    expect(logger.warn).toHaveBeenCalledWith(
      "⏳ Waiting after a rate limit",
      undefined,
      {
        attempt: 0,
        backoffMilliseconds: 60_000,
        retries: 1,
      },
    );

    vi.useRealTimers();
  });

  it("should throw when latin section request is not ok", async () => {
    vi.spyOn(
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ ok: boolean; status: number; statusText: string }>;
      },
      "fetchWithRetry",
    ).mockResolvedValue({
      ok: false,
      status: 404,
      statusText: "Not Found",
    });

    await expect(
      (
        command as unknown as {
          parseLatinSection: (href: string) => Promise<null | {
            $: cheerio.CheerioAPI;
            section: cheerio.Cheerio<AnyNode>;
          }>;
        }
      ).parseLatinSection("https://en.wiktionary.org/wiki/amo#Latin"),
    ).rejects.toThrow("HTTP 404 Not Found");
  });

  it("should parse latin section when response contains latin heading", async () => {
    vi.spyOn(
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ ok: boolean; text: () => Promise<string> }>;
      },
      "fetchWithRetry",
    ).mockResolvedValue({
      ok: true,
      text: async () =>
        await Promise.resolve(
          '<h2><span id="Latin">Latin</span></h2><p>amo</p><h2>English</h2>',
        ),
    });

    const parsed = await (
      command as unknown as {
        parseLatinSection: (href: string) => Promise<null | {
          $: cheerio.CheerioAPI;
          section: cheerio.Cheerio<AnyNode>;
        }>;
      }
    ).parseLatinSection("https://en.wiktionary.org/wiki/amo#Latin");

    expect(parsed).not.toBeNull();
    expect(parsed?.section.length).toBeGreaterThan(0);
  });

  it("should return null when latin section cannot be found", async () => {
    vi.spyOn(
      command as unknown as {
        fetchWithRetry: (
          url: string,
          retries?: number,
        ) => Promise<{ ok: boolean; text: () => Promise<string> }>;
      },
      "fetchWithRetry",
    ).mockResolvedValue({
      ok: true,
      text: async () =>
        await Promise.resolve('<h2><span id="English">English</span></h2>'),
    });

    const parsed = await (
      command as unknown as {
        parseLatinSection: (href: string) => Promise<null | {
          $: cheerio.CheerioAPI;
          section: cheerio.Cheerio<AnyNode>;
        }>;
      }
    ).parseLatinSection("https://en.wiktionary.org/wiki/amo#Latin");

    expect(parsed).toBeNull();
  });

  it("should log a word that fails once, with its stack", async () => {
    vi.spyOn(
      command as unknown as {
        parseLatinSection: (href: string) => Promise<null>;
      },
      "parseLatinSection",
    ).mockRejectedValue(new Error("word failure"));

    const $ = cheerio.load('<a href="/wiki/amo">amo</a>');
    const anchor = $("a").get(0);
    if (!anchor) {
      throw new Error("Expected anchor node");
    }

    await (
      command as unknown as {
        processWiktionaryCategoryLink: (
          element: Element,
          cheerioApi: cheerio.CheerioAPI,
          category: string,
        ) => Promise<void>;
      }
    ).processWiktionaryCategoryLink(anchor, $, "lemma");

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔤 Failed ingesting word",
      expect.stringContaining("word failure\n    at ") as string,
      { word: "amo" },
    );
  });

  it("should log a word that fails with a non-Error value", async () => {
    vi.spyOn(
      command as unknown as {
        parseLatinSection: (href: string) => Promise<null>;
      },
      "parseLatinSection",
    ).mockRejectedValue("word failure string");

    const cheerioApi = cheerio.load('<a href="/wiki/amo">amo</a>');
    const anchor = cheerioApi("a").get(0);
    if (!anchor) {
      throw new Error("Expected anchor node");
    }

    await (
      command as unknown as {
        processWiktionaryCategoryLink: (
          element: Element,
          cheerioApi: cheerio.CheerioAPI,
          category: string,
        ) => Promise<void>;
      }
    ).processWiktionaryCategoryLink(anchor, cheerioApi, "lemma");

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🔤 Failed ingesting word",
      expect.stringContaining("word failure string") as string,
      { word: "amo" },
    );
  });

  it("should process wiktionary category link and wait for request delay", async () => {
    vi.useFakeTimers();

    const ingestWordSpy = vi
      .spyOn(
        command as unknown as {
          ingestWord: (
            word: string,
            urlPath: string,
            category: string,
          ) => Promise<boolean>;
        },
        "ingestWord",
      )
      .mockResolvedValue(true);

    const $ = cheerio.load('<a href="/wiki/amo">amo</a>');
    const anchor = $("a").get(0);
    if (!anchor) {
      throw new Error("Expected anchor node");
    }

    const promise = (
      command as unknown as {
        processWiktionaryCategoryLink: (
          element: Element,
          cheerioApi: cheerio.CheerioAPI,
          category: string,
        ) => Promise<void>;
      }
    ).processWiktionaryCategoryLink(anchor, $, "lemma");

    await vi.advanceTimersByTimeAsync(500);
    await promise;

    expect(ingestWordSpy).toHaveBeenCalledWith("amo", "/wiki/amo", "lemma");

    vi.useRealTimers();
  });

  it("should stop when a fetched page cannot be saved", async () => {
    const $ = cheerio.load('<div id="Latin"><p>latin content</p></div>');
    vi.spyOn(
      command as unknown as {
        parseLatinSection: (href: string) => Promise<{
          $: cheerio.CheerioAPI;
          section: cheerio.Cheerio<AnyNode>;
        }>;
      },
      "parseLatinSection",
    ).mockResolvedValue({ $, section: $("#Latin") });
    pagesService.save.mockRejectedValueOnce(new Error("no database"));

    await expect(
      (
        command as unknown as {
          ingestWord: (
            word: string,
            urlPath: string,
            category: string,
          ) => Promise<boolean>;
        }
      ).ingestWord("amo", "/wiki/amo", "lemma"),
    ).rejects.toThrow("no database");
    expect(logger.error).not.toHaveBeenCalled();
  });

  it("should log a category that fails once, with its stack, and stop", async () => {
    vi.spyOn(
      command as unknown as {
        fetchCategoryPage: (urlPath: string) => Promise<cheerio.CheerioAPI>;
      },
      "fetchCategoryPage",
    ).mockRejectedValue(new Error("category failure"));

    await expect(
      (
        command as unknown as {
          ingestCategory: (
            category: "lemma",
            startPath?: string,
          ) => Promise<void>;
        }
      ).ingestCategory("lemma", "/wiki/start"),
    ).rejects.toThrow("category failure");

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🌐 Failed ingesting category",
      expect.stringContaining("Error: category failure\n    at ") as string,
      {
        category: "lemma",
        url: "https://en.wiktionary.org/wiki/start",
      },
    );
  });

  it("should use category error message when error stack is empty", () => {
    const categoryError = new Error("category message fallback");
    categoryError.stack = "";

    (
      command as unknown as {
        handleCategoryError: (
          category: "lemma",
          urlPath: string,
          error: unknown,
        ) => void;
      }
    ).handleCategoryError("lemma", "/wiki/start", categoryError);

    expect(logger.error).toHaveBeenCalledWith(
      "🌐 Failed ingesting category",
      "category message fallback",
      expect.objectContaining({ category: "lemma" }),
    );
  });

  it("should stringify non-Error category failures", () => {
    (
      command as unknown as {
        handleCategoryError: (
          category: "lemma",
          urlPath: string,
          error: unknown,
        ) => void;
      }
    ).handleCategoryError("lemma", "/wiki/start", "category failure string");

    expect(logger.error).toHaveBeenCalledWith(
      "🌐 Failed ingesting category",
      "category failure string",
      expect.objectContaining({ category: "lemma" }),
    );
  });

  it("should call process link for category page anchors", async () => {
    const firstPage = cheerio.load(`
      <div id="mw-pages">
        <div class="mw-category">
          <div class="mw-category-group">
            <ul><li><a href="/wiki/amo">amo</a></li></ul>
          </div>
        </div>
      </div>
      <a href="">next page</a>
    `);

    vi.spyOn(
      command as unknown as {
        fetchCategoryPage: (urlPath: string) => Promise<cheerio.CheerioAPI>;
      },
      "fetchCategoryPage",
    ).mockResolvedValue(firstPage);

    const processLinkSpy = vi
      .spyOn(
        command as unknown as {
          processWiktionaryCategoryLink: (
            element: Element,
            cheerioApi: cheerio.CheerioAPI,
            category: string,
          ) => Promise<void>;
        },
        "processWiktionaryCategoryLink",
      )
      .mockResolvedValue(undefined);

    await (
      command as unknown as {
        ingestCategory: (
          category: "lemma",
          startPath?: string,
        ) => Promise<void>;
      }
    ).ingestCategory("lemma", "/wiki/start");

    expect(processLinkSpy).toHaveBeenCalledTimes(1);
  });

  it("should follow pagination from default category start path", async () => {
    const firstPage = cheerio.load(`
      <div id="mw-pages">
        <div class="mw-category">
          <div class="mw-category-group">
            <ul><li><a href="/wiki/amo">amo</a></li></ul>
          </div>
        </div>
      </div>
      <a href="/wiki/page-2">next page</a>
    `);
    const secondPage = cheerio.load(`
      <div id="mw-pages">
        <div class="mw-category">
          <div class="mw-category-group">
            <ul><li><a href="/wiki/video">video</a></li></ul>
          </div>
        </div>
      </div>
    `);

    const fetchCategoryPageSpy = vi
      .spyOn(
        command as unknown as {
          fetchCategoryPage: (urlPath: string) => Promise<cheerio.CheerioAPI>;
        },
        "fetchCategoryPage",
      )
      .mockResolvedValueOnce(firstPage)
      .mockResolvedValueOnce(secondPage);

    const processLinkSpy = vi
      .spyOn(
        command as unknown as {
          processWiktionaryCategoryLink: (
            element: Element,
            cheerioApi: cheerio.CheerioAPI,
            category: string,
          ) => Promise<void>;
        },
        "processWiktionaryCategoryLink",
      )
      .mockResolvedValue(undefined);

    await (
      command as unknown as {
        ingestCategory: (
          category: "lemma",
          startPath?: string,
        ) => Promise<void>;
      }
    ).ingestCategory("lemma");

    expect(fetchCategoryPageSpy).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining("Category:Latin_lemmas"),
    );
    expect(fetchCategoryPageSpy).toHaveBeenNthCalledWith(2, "/wiki/page-2");
    expect(processLinkSpy).toHaveBeenCalledTimes(2);
  });

  it("should stop at the end lemma instead of following pagination", async () => {
    const page = cheerio.load(`
      <div id="mw-pages">
        <div class="mw-category">
          <div class="mw-category-group">
            <ul>
              <li><a href="/wiki/amo">amo</a></li>
              <li><a href="/wiki/Zeta">Zeta</a></li>
            </ul>
          </div>
        </div>
      </div>
      <a href="/wiki/page-2">next page</a>
    `);
    const fetchCategoryPageSpy = vi
      .spyOn(
        command as unknown as {
          fetchCategoryPage: (urlPath: string) => Promise<cheerio.CheerioAPI>;
        },
        "fetchCategoryPage",
      )
      .mockResolvedValue(page);
    const processLinkSpy = vi
      .spyOn(
        command as unknown as {
          processWiktionaryCategoryLink: (
            element: Element,
            cheerioApi: cheerio.CheerioAPI,
            category: string,
          ) => Promise<void>;
        },
        "processWiktionaryCategoryLink",
      )
      .mockResolvedValue(undefined);

    await (
      command as unknown as {
        ingestCategory: (
          category: "lemma",
          startPath?: string,
          endLemma?: string,
        ) => Promise<void>;
      }
    ).ingestCategory("lemma", undefined, "major");

    expect(processLinkSpy).toHaveBeenCalledTimes(1);
    expect(fetchCategoryPageSpy).toHaveBeenCalledTimes(1);
  });

  it("should not read a reconstruction, appendix or non-Latin-letter entry as the end of the range", async () => {
    const page = cheerio.load(`
      <div id="mw-pages">
        <div class="mw-category">
          <div class="mw-category-group">
            <ul>
              <li><a href="/wiki/Reconstruction:Latin/zzz">Reconstruction:Latin/zzz</a></li>
              <li><a href="/wiki/ƚ">ƚ</a></li>
              <li><a href="/wiki/s̄">s̄</a></li>
              <li><a href="/wiki/amo">amo</a></li>
            </ul>
          </div>
        </div>
      </div>
    `);
    vi.spyOn(
      command as unknown as {
        fetchCategoryPage: (urlPath: string) => Promise<cheerio.CheerioAPI>;
      },
      "fetchCategoryPage",
    ).mockResolvedValue(page);
    const processLinkSpy = vi
      .spyOn(
        command as unknown as {
          processWiktionaryCategoryLink: (
            element: Element,
            cheerioApi: cheerio.CheerioAPI,
            category: string,
          ) => Promise<void>;
        },
        "processWiktionaryCategoryLink",
      )
      .mockResolvedValue(undefined);

    await (
      command as unknown as {
        ingestCategory: (
          category: "lemma",
          startPath?: string,
          endLemma?: string,
        ) => Promise<void>;
      }
    ).ingestCategory("lemma", undefined, "major");

    expect(processLinkSpy).toHaveBeenCalledTimes(4);
  });

  it("should start every category at a start word given alone", async () => {
    const ingestCategorySpy = vi
      .spyOn(
        command as unknown as {
          ingestCategory: (
            category: string,
            startPath?: string,
            end?: string,
          ) => Promise<void>;
        },
        "ingestCategory",
      )
      .mockResolvedValue(undefined);

    await command.ingestWiktionary("major", "Mz");

    expect(ingestCategorySpy).toHaveBeenCalledTimes(4);
    expect(ingestCategorySpy).toHaveBeenCalledWith(
      "lemma",
      "/w/index.php?title=Category:Latin_lemmas&pagefrom=major",
      "mz",
    );
  });

  it("should bound only the categories a position names", async () => {
    const ingestCategorySpy = vi
      .spyOn(
        command as unknown as {
          ingestCategory: (
            category: string,
            startPath?: string,
            end?: string,
          ) => Promise<void>;
        },
        "ingestCategory",
      )
      .mockResolvedValue(undefined);

    await command.ingestWiktionary("lemma/major", "participle/Mz");

    expect(ingestCategorySpy.mock.calls).toStrictEqual([
      [
        "lemma",
        "/w/index.php?title=Category:Latin_lemmas&pagefrom=major",
        undefined,
      ],
      ["participle", undefined, "mz"],
    ]);
  });

  it("should pass the bounds of run to the scrape", async () => {
    const ingestWiktionarySpy = vi
      .spyOn(command, "ingestWiktionary")
      .mockResolvedValue(undefined);

    await command.run([], { end: "n", start: "m" });

    expect(ingestWiktionarySpy).toHaveBeenCalledWith("m", "n");
  });

  it("should return option values unchanged", () => {
    expect(command.parseStart("m")).toBe("m");
    expect(command.parseEnd("n")).toBe("n");
  });

  it("should ingest all configured categories", async () => {
    const ingestCategorySpy = vi
      .spyOn(
        command as unknown as {
          ingestCategory: (
            category: string,
            startPath?: string,
          ) => Promise<void>;
        },
        "ingestCategory",
      )
      .mockResolvedValue(undefined);

    await command.ingestWiktionary();

    expect(ingestCategorySpy).toHaveBeenCalledTimes(4);
  });

  it("should delegate run to ingestWiktionary", async () => {
    const ingestWiktionarySpy = vi
      .spyOn(command, "ingestWiktionary")
      .mockResolvedValue(undefined);

    await command.run();

    expect(ingestWiktionarySpy).toHaveBeenCalledTimes(1);
  });

  it("should not append #Latin when href already includes it", async () => {
    const parseLatinSectionSpy = vi
      .spyOn(
        command as unknown as {
          parseLatinSection: (href: string) => Promise<null | {
            $: cheerio.CheerioAPI;
            section: cheerio.Cheerio<AnyNode>;
          }>;
        },
        "parseLatinSection",
      )
      .mockResolvedValue(null);

    await (
      command as unknown as {
        ingestWord: (
          word: string,
          urlPath: string,
          category: string,
        ) => Promise<void>;
      }
    ).ingestWord("amo", "/wiki/amo#Latin", "lemma");

    expect(parseLatinSectionSpy).toHaveBeenCalledWith(
      "https://en.wiktionary.org/wiki/amo#Latin",
    );
  });

  it("should process category link with missing href using empty fallback", async () => {
    vi.useFakeTimers();

    const ingestWordSpy = vi
      .spyOn(
        command as unknown as {
          ingestWord: (
            word: string,
            urlPath: string,
            category: string,
          ) => Promise<boolean>;
        },
        "ingestWord",
      )
      .mockResolvedValue(true);

    const cheerioApi = cheerio.load("<a>amo</a>");
    const anchor = cheerioApi("a").get(0);
    if (!anchor) {
      throw new Error("Expected anchor node");
    }

    const processPromise = (
      command as unknown as {
        processWiktionaryCategoryLink: (
          element: Element,
          cheerioApi: cheerio.CheerioAPI,
          category: string,
        ) => Promise<void>;
      }
    ).processWiktionaryCategoryLink(anchor, cheerioApi, "lemma");

    await vi.advanceTimersByTimeAsync(500);
    await processPromise;

    expect(ingestWordSpy).toHaveBeenCalledWith("amo", "", "lemma");

    vi.useRealTimers();
  });

  it("should use word error message fallback when stack is empty", async () => {
    const wordError = new Error("word message fallback");
    wordError.stack = "";

    vi.spyOn(
      command as unknown as {
        parseLatinSection: (href: string) => Promise<null>;
      },
      "parseLatinSection",
    ).mockRejectedValue(wordError);

    const cheerioApi = cheerio.load('<a href="/wiki/amo">amo</a>');
    const anchor = cheerioApi("a").get(0);
    if (!anchor) {
      throw new Error("Expected anchor node");
    }

    await (
      command as unknown as {
        processWiktionaryCategoryLink: (
          element: Element,
          cheerioApi: cheerio.CheerioAPI,
          category: string,
        ) => Promise<void>;
      }
    ).processWiktionaryCategoryLink(anchor, cheerioApi, "lemma");

    expect(logger.error).toHaveBeenCalledWith(
      "🔤 Failed ingesting word",
      "word message fallback",
      { word: "amo" },
    );
  });
});
