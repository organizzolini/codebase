import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { IngestionRunService } from "../../../ingestion-run/ingestion-run.service";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { LatinLibraryCommand } from "./latin-library.command";
import { LatinLibraryCrawlService } from "./modules/latin-library-crawl/latin-library-crawl.service";

import type { BuiltTestingModule } from "@codebase/testing/nestjs";

type Fetch = (url: string) => Promise<Response>;

describe(LatinLibraryCommand, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
    LatinLibraryCrawlService,
    IngestionRunService,
  ];
  let command: LatinLibraryCommand;
  let logger: BuiltTestingModule<LatinLibraryCommand>["logger"];

  beforeAll(async () => {
    const built = await buildTestingModule(LatinLibraryCommand, { providers });

    command = built.instance;
    logger = built.logger;
  });

  beforeEach(() => {
    resetCommandTestHarness();
    librarySources.save.mockResolvedValue(undefined);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LatinLibraryCommand, {
      providers,
    });

    expect(instance).toBeInstanceOf(LatinLibraryCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(LatinLibraryCommand, { providers });
  });

  const HOST = "https://www.thelatinlibrary.com/";

  interface Internals {
    processCategoryHref: (
      href: string,
      finalAuthorUrls: string[],
      fetched: Set<string>,
    ) => Promise<void>;
    processLink: (
      href: string,
      baseUrl: string,
      enqueue: (url: string) => void,
    ) => void;
  }

  const internals = (): Internals => command as unknown as Internals;

  /** Serves each URL's body; any other is not found. */
  const serve = (pages: Record<string, string>): void => {
    vi.stubGlobal(
      "fetch",
      vi.fn<Fetch>(async (url) => {
        const page = pages[url];
        return await Promise.resolve(
          page === undefined
            ? new Response("", { status: 404 })
            : new Response(page),
        );
      }),
    );
  };

  /** An index whose author table links to `hrefs`. */
  const index = (...hrefs: string[]): string =>
    `<p><table><tr>${hrefs.map((href) => `<td><a href="${href}">a</a></td>`).join("")}</tr></table></p>`;

  const savedPaths = (): unknown[] =>
    librarySources.save.mock.calls.map((call) => call[1]);

  it("should enqueue only allowed links on the same host", () => {
    const enqueue = vi.fn<(url: string) => void>();

    for (const href of [
      "index.html",
      "mailto:hi@example.com",
      "https://example.com/outside.html",
      "/ll1/skip.html",
      "aeneid.html",
    ]) {
      internals().processLink(href, `${HOST}vergil/`, enqueue);
    }

    expect(enqueue.mock.calls).toStrictEqual([[`${HOST}vergil/aeneid.html`]]);
  });

  it("should read category links, fixing the unlinked Biblia Sacra", async () => {
    serve({
      [`${HOST}christian.html`]:
        '<table><tr><td><a>Biblia Sacra</a></td><td><a href="/a.html">A</a></td><td><a href="classics.html">Skip</a></td></tr></table>',
    });
    const authorUrls: string[] = [];

    await internals().processCategoryHref(
      "christian.html",
      authorUrls,
      new Set(),
    );

    expect(authorUrls).toStrictEqual(["bible.html", "a.html"]);
  });

  it("fetches a repeated author page and a page stored under one path once", async () => {
    serve({
      [`${HOST}a.html`]: '<a href="a">again</a><a href="b.html">b</a>',
      [`${HOST}b.html`]: '<a href="a.html#top">back</a>',
      [HOST]: index("a.html", "a.html"),
    });

    await command.run();

    expect(savedPaths()).toStrictEqual(["index.html", "a.html", "b.html"]);
  });

  /** Every URL the run asked for, in order. */
  const asked = (): unknown[] =>
    vi.mocked(globalThis.fetch).mock.calls.map((call) => call[0]);

  it("fetches a path again when the fetch that reached it first failed", async () => {
    serve({
      [`${HOST}a.html`]: '<a href="foo">foo</a>',
      [`${HOST}foo.html`]: "foo",
      [HOST]: index("a.html", "foo.html"),
    });

    await command.run();

    expect(savedPaths()).toStrictEqual(["index.html", "a.html", "foo.html"]);
  });

  it.each([
    ["answers", { [`${HOST}foo.html`]: "second", [`${HOST}foo`]: "first" }, 1],
    ["fails", {}, 2],
  ])(
    "asks for one path reached twice at once, one URL at a time, when it %s",
    async (_name, pages, fetches) => {
      serve({
        [`${HOST}a.html`]: '<a href="foo">1</a><a href="foo.html">2</a>',
        ...pages,
        [HOST]: index("a.html"),
      });

      await command.run();

      expect(asked()).toHaveLength(2 + fetches);
      expect(savedPaths()).toStrictEqual(
        fetches === 1
          ? ["index.html", "a.html", "foo.html"]
          : ["index.html", "a.html"],
      );
    },
  );

  it("follows an extensionless link, skipping anchors it cannot use", async () => {
    serve({
      [`${HOST}a.html`]:
        '<a name="top">top</a><a href="map.jpg">map</a><a href="vergil">v</a>',
      [`${HOST}vergil/aeneid.html`]: "arma",
      [`${HOST}vergil`]: '<a href="aeneid.html">aeneid</a>',
      [HOST]: index("a.html"),
    });

    await command.run();

    expect(asked()).toStrictEqual([
      HOST,
      `${HOST}a.html`,
      `${HOST}vergil`,
      `${HOST}vergil/aeneid.html`,
    ]);
  });

  it("follows the stored links of a page it cannot fetch", async () => {
    serve({ [`${HOST}b.html`]: "b", [HOST]: index("a.html") });
    librarySources.findContent.mockResolvedValueOnce('<a href="b.html">b</a>');

    await command.run();

    expect(savedPaths()).toStrictEqual(["index.html", "b.html"]);
    expect(logger.warn).toHaveBeenCalledWith("📥 Failed fetching", undefined, {
      status: 404,
      url: `${HOST}a.html`,
    });
  });

  it("logs a broken connection and a link it cannot read, and goes on", async () => {
    serve({
      [`${HOST}b.html`]: '<a href="http://[">broken</a>',
      [HOST]: index("a.html", "b.html"),
    });
    const served = globalThis.fetch;
    vi.stubGlobal(
      "fetch",
      vi.fn<Fetch>(async (url) => {
        if (url.endsWith("a.html")) throw new Error("reset");
        return await served(url);
      }),
    );
    librarySources.findContent.mockResolvedValueOnce(null);

    await command.run();

    expect(savedPaths()).toStrictEqual(["index.html", "b.html"]);
    expect(logger.error).toHaveBeenCalledTimes(2);
    expect(logger.error).toHaveBeenCalledWith(
      "📥 Failed downloading",
      expect.stringContaining("Error: reset\n    at ") as string,
      { url: `${HOST}a.html` },
    );
    expect(logger.error).toHaveBeenCalledWith(
      "📜 Failed processing",
      expect.stringContaining("Invalid URL\n    at ") as string,
      { urlString: `${HOST}b.html` },
    );
  });

  it("stops when a listing cannot be fetched", async () => {
    serve({});

    await expect(command.run()).rejects.toThrow("author listing");
  });

  it("stops when a page cannot be saved", async () => {
    serve({ [HOST]: index() });
    librarySources.save.mockRejectedValueOnce(new Error("no database"));

    await expect(command.run()).rejects.toThrow("no database");
  });

  it("takes its bounds as written", () => {
    expect(command.parseStart("a.html")).toBe("a.html");
    expect(command.parseEnd("b.html")).toBe("b.html");
  });
});
