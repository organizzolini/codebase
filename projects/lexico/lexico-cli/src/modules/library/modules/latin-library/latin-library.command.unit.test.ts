import { appendFile } from "node:fs/promises";

import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import {
  buildTestingModule,
  mockErrorLogEntries,
  setErrorLogFilePath,
} from "@codebase/testing/nestjs";

import { resetCommandTestHarness } from "../../../../../testing/command-harness";
import { LibrarySourcesService } from "../library-sources/library-sources.service";

import { LatinLibraryCommand } from "./latin-library.command";

import type * as FileSystemHelpers from "@codebase/testing/file-system";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";

vi.mock("node:fs/promises", async () => {
  const { mockFileSystem } = await vi.importActual<typeof FileSystemHelpers>(
    "@codebase/testing/file-system",
  );

  return mockFileSystem();
});

type Fetch = (url: string) => Promise<Response>;

describe(LatinLibraryCommand, () => {
  const librarySources = createMock<LibrarySourcesService>();
  const providers = [
    { provide: LibrarySourcesService, useValue: librarySources },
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
    vi.mocked(appendFile).mockResolvedValue(undefined);
    librarySources.save.mockResolvedValue(undefined);
    librarySources.selectRange.mockImplementation((paths) => paths);
    mockErrorLogEntries(logger);
    setErrorLogFilePath(command, "/tmp/latin-library-errors.log");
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
    getRelativePath: (urlString: string, host: string) => string;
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
    shouldSkipLink: (href: string) => boolean;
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

  it.each([
    ["index.html", true],
    ["mailto:hello@example.com", true],
    ["chapter.pdf", true],
    ["vergil/aeneid.html", false],
    ["vergil/aeneid", false],
  ] as const)("should determine skip state for %s", (href, expectedValue) => {
    expect(internals().shouldSkipLink(href)).toBe(expectedValue);
  });

  it.each([
    ["", "index.html"],
    ["vergil/", "vergil/index.html"],
    ["vergil/aeneid", "vergil/aeneid.html"],
    ["/vergil.html", "vergil.html"],
  ])("stores %j at %s", (href, expected) => {
    expect(internals().getRelativePath(`${HOST}${href}`, HOST)).toBe(expected);
  });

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

  it("follows the stored links of a page it cannot fetch", async () => {
    serve({ [`${HOST}b.html`]: "b", [HOST]: index("a.html") });
    librarySources.findContent.mockResolvedValueOnce('<a href="b.html">b</a>');

    await command.run();

    expect(savedPaths()).toStrictEqual(["index.html", "b.html"]);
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
    expect(vi.mocked(appendFile)).toHaveBeenCalledTimes(2);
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
