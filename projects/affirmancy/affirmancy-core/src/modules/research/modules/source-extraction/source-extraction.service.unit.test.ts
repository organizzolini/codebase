import { JSDOM } from "jsdom";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { loadSourceFixture } from "../../../../../testing/source-fixtures";

import { SourceExtractionService } from "./source-extraction.service";

import type { LoggerServiceContract } from "@codebase/observability";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type * as ReadabilityModule from "@mozilla/readability";

type ReadabilityArticle = NonNullable<
  ReturnType<ReadabilityModule.Readability["parse"]>
>;

type StagedParse = () => null | ReadabilityArticle;

const readabilityStub = vi.hoisted(() => ({
  parse: undefined as StagedParse | undefined,
}));

// The real Readability, except when a test stages what `parse` gives back.
vi.mock("@mozilla/readability", async (importOriginal) => {
  const original = await importOriginal<typeof ReadabilityModule>();

  return {
    ...original,
    Readability: class extends original.Readability {
      override parse(): ReturnType<ReadabilityModule.Readability["parse"]> {
        return readabilityStub.parse ? readabilityStub.parse() : super.parse();
      }
    },
  };
});

const ARTICLE_URL = "https://example.test/hebrew-letters";

function article(overrides: Partial<ReadabilityArticle>): ReadabilityArticle {
  return {
    byline: null,
    content: null,
    dir: null,
    excerpt: null,
    lang: null,
    length: null,
    publishedTime: null,
    siteName: null,
    textContent: null,
    title: null,
    ...overrides,
  };
}

describe(SourceExtractionService, () => {
  let service: SourceExtractionService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SourceExtractionService));
  });

  afterEach(() => {
    readabilityStub.parse = undefined;
  });

  async function build(): Promise<{
    logger: DeepMocked<LoggerServiceContract>;
    service: SourceExtractionService;
  }> {
    const { instance, logger } = await buildTestingModule(
      SourceExtractionService,
    );

    return { logger, service: instance };
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SourceExtractionService);

    expect(instance).toBeInstanceOf(SourceExtractionService);
  });

  it("names itself as the extractor stored with each source", async () => {
    const { service } = await build();

    expect(service.name).toBe("readability");
  });

  it("extracts the article's title and text without the page furniture", async () => {
    const { service } = await build();

    const extracted = await service.extract({
      html: loadSourceFixture("article-with-table"),
      url: ARTICLE_URL,
    });

    expect(extracted?.title).toContain("The Hebrew Letters");
    expect(extracted?.text).toContain("Each of the twenty-two letters");
    expect(extracted?.text).toContain("## Three classes");
    expect(extracted?.text).toContain("- Doubles: the seven planets");
    expect(extracted?.text).not.toContain("Member login");
    expect(extracted?.text).not.toContain("cookies");
    expect(extracted?.text).not.toContain("Subscribe to our newsletter");
  });

  it("keeps the cells of a table apart, as the page's own rows", async () => {
    const { service } = await build();

    const extracted = await service.extract({
      html: loadSourceFixture("article-with-table"),
      url: ARTICLE_URL,
    });

    expect(extracted?.text).toContain(
      "| Number | Letter | Name | Literal Meaning |",
    );
    expect(extracted?.text).toContain("| 1 | א | Aleph | Ox |");
    expect(extracted?.text).toContain("| 4 | ד | Dalet | Door |");
    expect(extracted?.text).not.toContain("AlephOx");
    expect(extracted?.text).toContain("Line one\nLine two after a break");
  });

  it("returns nothing for a page with no text to extract", async () => {
    const { service } = await build();

    await expect(
      service.extract({
        html: loadSourceFixture("script-only-challenge"),
        url: ARTICLE_URL,
      }),
    ).resolves.toBeUndefined();
  });

  it("returns nothing and warns when the page cannot be read", async () => {
    const { logger, service } = await build();

    await expect(
      service.extract({ html: "<p>Text</p>", url: "not a url" }),
    ).resolves.toBeUndefined();
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining("Failed extracting not a url"),
    );
  });

  it("returns nothing when Readability finds no article", async () => {
    const { service } = await build();
    readabilityStub.parse = (): null => null;

    await expect(
      service.extract({ html: "<p>Text</p>", url: ARTICLE_URL }),
    ).resolves.toBeUndefined();
  });

  it("returns nothing when the article has no content", async () => {
    const { service } = await build();
    readabilityStub.parse = (): ReadabilityArticle =>
      article({ content: null, title: "Title" });

    await expect(
      service.extract({ html: "<p>Text</p>", url: ARTICLE_URL }),
    ).resolves.toBeUndefined();
  });

  it("gives an empty title when the article has none", async () => {
    const { service } = await build();
    readabilityStub.parse = (): ReadabilityArticle =>
      article({ content: "Some text", title: null });

    await expect(
      service.extract({ html: "<p>Text</p>", url: ARTICLE_URL }),
    ).resolves.toStrictEqual({ text: "Some text", title: "" });
  });

  it("warns with the text of anything thrown that is not an error", async () => {
    const { logger, service } = await build();
    readabilityStub.parse = (): never => {
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw "parser gave up";
    };

    await service.extract({ html: "<p>Text</p>", url: ARTICLE_URL });

    expect(logger.warn).toHaveBeenCalledWith(
      `⚠️ Failed extracting ${ARTICLE_URL}: parser gave up`,
    );
  });

  it("sets logger context", async () => {
    await expectLoggerContext(SourceExtractionService);
  });

  function render(markup: string): string {
    return service.renderNodeAsText(new JSDOM(markup).window.document.body);
  }

  describe("renderNodeAsText", () => {
    it("separates the cells of a table row and puts each row on its own line", () => {
      const text = render(
        "<table><tr><th>Name</th><th>Meaning</th></tr><tr><td>Aleph</td><td>Ox</td></tr></table>",
      );

      expect(text).toBe("| Name | Meaning |\n| Aleph | Ox |");
    });

    it("keeps a cell's paragraphs apart on one line", () => {
      const text = render(
        "<table><tr><td><p>Ox</p><p>Strength</p></td><td>Home<br>Door</td></tr></table>",
      );

      expect(text).toBe("| Ox Strength | Home Door |");
    });

    it("flattens a table nested in a cell", () => {
      const text = render(
        "<table><tr><td><table><tr><td>One</td><td>Two</td></tr></table></td><td>Three</td></tr></table>",
      );

      expect(text).toBe("| One Two | Three |");
    });

    it("writes headings, paragraphs and list items on lines of their own", () => {
      const text = render(
        "<h2>Classes</h2><p>Three of them.</p><ul><li>Mothers</li><li>Doubles</li></ul>",
      );

      expect(text).toBe("## Classes\nThree of them.\n- Mothers\n- Doubles");
    });

    it("keeps inline elements in the line they sit in", () => {
      expect(
        render("<p>The <em>first</em> and <a href='/x'>last</a>.</p>"),
      ).toBe("The first and last.");
    });

    it("turns a line break into a new line and collapses whitespace", () => {
      expect(render("<p>One\n\n   line<br>Next   line</p>")).toBe(
        "One line\nNext line",
      );
    });

    it("drops scripts, styles and comments", () => {
      expect(
        render(
          "<p>Kept</p><script>var hidden = 1;</script><style>p { color: red }</style><!-- note -->",
        ),
      ).toBe("Kept");
    });

    it("returns an empty string for an empty node", () => {
      expect(render("")).toBe("");
    });
  });
});
