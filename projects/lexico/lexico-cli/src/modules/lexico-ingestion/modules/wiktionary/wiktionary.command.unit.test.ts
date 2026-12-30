import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { StoredTextService } from "../../../stored-text/stored-text.service";
import { WiktionaryPagesService } from "../wiktionary-pages/wiktionary-pages.service";

import { WiktionaryCommand } from "./wiktionary.command";

import type { WiktionaryCommandOptions } from "./wiktionary.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

/** How the site answers one request. */
type Answer = () => Promise<Response> | Response;

const HOST = "https://en.wiktionary.org";

const AMO =
  '<div class="mw-heading"><h2 id="Latin">Latin</h2></div><p>amo</p><hr><p>English</p>';

/** The address a category is listed at, from a word on. */
function categoryPath(from = "a", title = "Latin_lemmas"): string {
  return `/w/index.php?title=Category:${title}&pagefrom=${from}`;
}

/** A category's listing: its links, and the address of its next page. */
function listing(links: [href: string, word: string][], next?: string): string {
  const items = links.map(
    ([href, word]) => `<li><a href="${href}">${word}</a></li>`,
  );
  return `<div id="mw-pages"><div class="mw-category"><div class="mw-category-group"><ul>${items.join("")}</ul></div></div></div>${next ? `<a href="${next}">next page</a>` : ""}`;
}

describe(WiktionaryCommand, () => {
  let command: WiktionaryCommand;
  let logger: BuiltTestingModule<WiktionaryCommand>["logger"];
  const pagesService = {
    save: vi.fn<(page: { word: string }) => Promise<void>>(),
  };
  const providers = [
    StoredTextService,
    { provide: WiktionaryPagesService, useValue: pagesService },
    IngestionRunService,
  ];
  const ALL_LETTERS = { end: "lemma/z", start: "lemma/a" };
  const fetchMock = vi.fn<(url: string, init?: object) => Promise<Response>>();

  /**
   * Runs the command, without its pauses, on a site answering each path with
   * its next answer, the last one from then on.
   */
  async function scrape(
    site: Record<string, Answer | string>,
    options: WiktionaryCommandOptions = ALL_LETTERS,
  ): Promise<void> {
    fetchMock.mockImplementation(async (url) => {
      const answer = site[url.slice(HOST.length)] ?? listing([]);
      return typeof answer === "string" ? new Response(answer) : await answer();
    });
    const [run] = await Promise.allSettled([
      command.run([], options),
      vi.runAllTimersAsync(),
    ]);
    if (run.status === "rejected") throw run.reason;
  }

  /** The words stored so far. */
  function stored(): string[] {
    return pagesService.save.mock.calls.map(([{ word }]) => word);
  }

  beforeAll(async () => {
    const built = await buildTestingModule(WiktionaryCommand, { providers });

    command = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    resetCommandTestHarness();
    vi.stubGlobal("fetch", fetchMock);
    vi.useFakeTimers();
  });

  afterEach(() => {
    resetCommandTestHarness({ useRealTimers: true });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WiktionaryCommand, {
      providers,
    });

    expect(instance).toBeInstanceOf(WiktionaryCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(WiktionaryCommand, { providers });
  });

  it.each(["/wiki/amo", "/wiki/amo#Latin"])(
    "should save the Latin section of a word listed at %s",
    async (href) => {
      await scrape({
        "/wiki/amo#Latin": AMO,
        [categoryPath()]: listing([[href, "amo"]]),
      });

      expect(pagesService.save).toHaveBeenCalledExactlyOnceWith({
        category: "lemma",
        href: `${HOST}/wiki/amo#Latin`,
        html: '<div class="amo"><p>amo</p></div>',
        word: "amo",
      });
      expect(fetchMock).toHaveBeenLastCalledWith(`${HOST}/wiki/amo#Latin`, {
        headers: { "User-Agent": expect.stringContaining("lexico-cli") },
      });
    },
  );

  it("should follow a category's pages to the last", async () => {
    await scrape({
      "/wiki/amo#Latin": AMO,
      "/wiki/page-2": listing([["/wiki/video", "video"]]),
      "/wiki/video#Latin": AMO,
      [categoryPath()]: listing([["/wiki/amo", "amo"]], "/wiki/page-2"),
    });

    expect(stored()).toStrictEqual(["amo", "video"]);
  });

  it("should stop at the end word instead of following pagination", async () => {
    await scrape(
      {
        "/wiki/amo#Latin": AMO,
        [categoryPath()]: listing(
          [
            ["/wiki/amo", "amo"],
            ["/wiki/Zeta", "Zeta"],
          ],
          "/wiki/page-2",
        ),
      },
      { end: "lemma/Major", start: "lemma/a" },
    );

    expect(stored()).toStrictEqual(["amo"]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("should not read an entry outside the Latin alphabet as the end of the range, nor save a subpage", async () => {
    const words = ["ƚ", "s̄", "amo"];
    await scrape(
      {
        ...Object.fromEntries(words.map((w) => [`/wiki/${w}#Latin`, AMO])),
        [categoryPath()]: listing([
          ["/wiki/Reconstruction:Latin/zzz", "Reconstruction:zzz"],
          ["/wiki/Appendix:Latin", "Appendix:zzz"],
          ["/wiki/amo", "am/o"],
          ...words.map((word): [string, string] => [`/wiki/${word}`, word]),
        ]),
      },
      { end: "lemma/major", start: "lemma/a" },
    );

    expect(stored()).toStrictEqual(words);
  });

  it.each<[string, WiktionaryCommandOptions, string[]]>([
    [
      "every category",
      {},
      [
        categoryPath("a", "Latin_comparative_adjectives"),
        categoryPath("a", "Latin_lemmas"),
        categoryPath("a", "Latin_participles"),
        categoryPath("a", "Latin_superlative_adjectives"),
      ],
    ],
    [
      "every category from a word given alone",
      { end: "Mz", start: "major" },
      [
        categoryPath("major", "Latin_comparative_adjectives"),
        categoryPath("major", "Latin_lemmas"),
        categoryPath("major", "Latin_participles"),
        categoryPath("major", "Latin_superlative_adjectives"),
      ],
    ],
    [
      "only the categories the positions name",
      { end: "participle/Mz", start: "lemma/major" },
      [
        categoryPath("major", "Latin_lemmas"),
        categoryPath("a", "Latin_participles"),
      ],
    ],
  ])("should read %s", async (_range, options, expected) => {
    await scrape({}, options);

    expect(
      fetchMock.mock.calls.map(([url]) => url.slice(HOST.length)),
    ).toStrictEqual(expected);
  });

  it("should return option values unchanged", () => {
    expect(command.parseStart("m")).toBe("m");
    expect(command.parseEnd("n")).toBe("n");
  });

  describe("a word that cannot be stored", () => {
    /** Scrapes `amo`, answered so, before a word that is stored. */
    async function scrapeBeside(
      answer: Answer | string,
      href = "/wiki/amo",
    ): Promise<void> {
      await scrape({
        "/wiki/amo#Latin": answer,
        "/wiki/video#Latin": AMO,
        [categoryPath()]: listing([
          [href, "amo"],
          ["/wiki/video", "video"],
        ]),
      });
    }

    it.each([
      [
        "without a page",
        AMO,
        "/w/index.php?title=amo",
        "🌐 Missing wiktionary page for word",
      ],
      [
        "without a Latin section",
        '<h2><span id="English">English</span></h2>',
        "/wiki/amo",
        "🌐 Missing latin entry for word",
      ],
    ])("should warn of a word %s", async (_problem, answer, href, warning) => {
      await scrapeBeside(answer, href);

      expect(logger.warn).toHaveBeenCalledExactlyOnceWith(warning, undefined, {
        word: "amo",
      });
      expect(stored()).toStrictEqual(["video"]);
    });

    const withoutStack = new Error("no stack");
    withoutStack.stack = "";

    it.each([
      ["its stack", new Error("word failure"), "word failure\n    at "],
      ["its message when it has no stack", withoutStack, "no stack"],
      ["its text when it is not an error", "failure string", "failure string"],
    ])("should log a failure once with %s", async (_detail, error, reason) => {
      await scrapeBeside(vi.fn<Answer>().mockRejectedValue(error));

      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        "🔤 Failed ingesting word",
        expect.stringContaining(reason),
        { word: "amo" },
      );
      expect(stored()).toStrictEqual(["video"]);
    });

    it("should log the status the site refused a word with", async () => {
      await scrapeBeside(
        () => new Response(null, { status: 404, statusText: "Not Found" }),
      );

      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        "🔤 Failed ingesting word",
        expect.stringContaining("HTTP 404 Not Found"),
        { word: "amo" },
      );
    });

    it("should stop the run when a fetched page cannot be saved", async () => {
      pagesService.save.mockRejectedValueOnce(new Error("no database"));

      await expect(scrapeBeside(AMO)).rejects.toThrow("no database");
      expect(stored()).toStrictEqual(["amo"]);
    });
  });

  it("should log a category that fails once, with its stack, and stop", async () => {
    await expect(
      scrape({
        [categoryPath()]: () =>
          new Response(null, {
            status: 500,
            statusText: "Internal Server Error",
          }),
      }),
    ).rejects.toThrow("HTTP 500 Internal Server Error");

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      "🌐 Failed ingesting category",
      expect.stringContaining("HTTP 500 Internal Server Error\n    at "),
      { category: "lemma", url: `${HOST}${categoryPath()}` },
    );
  });

  describe("a rate limit", () => {
    it.each([
      [null, 1000],
      ["0", 0],
      ["2", 2000],
      ["120", 60_000],
    ])(
      "should wait a Retry-After of %j for %i milliseconds and try again",
      async (retryAfter, backoffMilliseconds) => {
        const headers = retryAfter ? { "Retry-After": retryAfter } : {};
        const answers = [
          new Response(null, { headers, status: 429 }),
          new Response(listing([])),
        ];

        await scrape({
          [categoryPath()]: () => answers.shift() ?? new Response(),
        });

        expect(logger.warn).toHaveBeenCalledExactlyOnceWith(
          "⏳ Waiting after a rate limit",
          undefined,
          { attempt: 0, backoffMilliseconds, retries: 5 },
        );
        expect(fetchMock).toHaveBeenCalledTimes(2);
      },
    );

    it("should give up after its retries and one last attempt", async () => {
      await expect(
        scrape({ [categoryPath()]: () => new Response(null, { status: 429 }) }),
      ).rejects.toThrow("HTTP 429");

      expect(fetchMock).toHaveBeenCalledTimes(7);
      expect(logger.warn).toHaveBeenLastCalledWith(
        "🚫 Exhausted retries after a rate limit",
        undefined,
        { retries: 5, url: `${HOST}${categoryPath()}` },
      );
    });
  });
});
