import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import "reflect-metadata";

import {
  DataSource,
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
  WiktionaryPage,
} from "@codebase/lexico-db";
import { LoggerModule, LoggerService } from "@codebase/observability";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { WiktionaryCommand } from "./wiktionary.command";
import { WiktionaryModule } from "./wiktionary.module";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";
import type { MockInstance } from "vitest";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** What each category lists, in the order Wiktionary lists it. */
const LISTINGS: Record<string, readonly string[]> = {
  Latin_comparative_adjectives: ["altior"],
  Latin_lemmas: ["amo", "aqua"],
  Latin_participles: ["amandus", "amans", "amatus"],
  Latin_superlative_adjectives: ["altissimus"],
};

/** A category listing from `pagefrom` on, as Wiktionary answers it. */
function listing(url: URL): string {
  const category =
    url.searchParams.get("title")?.replace("Category:", "") ?? "";
  const from = url.searchParams.get("pagefrom") ?? "";
  const links = (LISTINGS[category] ?? [])
    .filter((word) => word >= from)
    .map((word) => `<li><a href="/wiki/${word}">${word}</a></li>`);
  return `<div id="mw-pages"><div class="mw-category"><div class="mw-category-group"><ul>${links.join("")}</ul></div></div></div>`;
}

const article = (body: string): string =>
  `<div class="mw-heading mw-heading2"><h2 id="Latin">Latin</h2></div><p>${body}</p>`;

describe("wiktionary command", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let application: TestingModule;
  let dataSource: DataSource;
  let command: WiktionaryCommand;
  let info: MockInstance<LoggerService["info"]>;
  /** How each word's article answers; a word not named has a plain one. */
  let answers: Record<string, () => Response>;
  /** The category whose listing cannot be fetched. */
  let failing: string;

  beforeAll(async () => {
    container = await startPostgresContainer({
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
    });
    for (const [name, value] of Object.entries(container.environment)) {
      vi.stubEnv(name, value);
    }
    application = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
        LexicoDatabaseModule,
        LoggerModule,
        WiktionaryModule,
      ],
    }).compile();
    dataSource = application.get(DataSource, { strict: false });
    command = application.get(WiktionaryCommand, { strict: false });
    // The pause between words is not what these tests are about.
    Reflect.set(command, "requestDelayMilliseconds", 0);
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await dataSource.query("DELETE FROM lexico.wiktionary_pages");
    vi.restoreAllMocks();
    answers = {};
    failing = "";
    info = vi.spyOn(LoggerService.prototype, "info");
    vi.stubGlobal("fetch", async (input: string) => {
      const url = new URL(input);
      if (url.pathname === "/w/index.php") {
        return url.searchParams.get("title") === `Category:${failing}`
          ? new Response("", { status: 503 })
          : new Response(listing(url));
      }
      const word = decodeURIComponent(url.pathname.replace("/wiki/", ""));
      const answer = answers[word];
      return await Promise.resolve(
        answer ? answer() : new Response(article(word)),
      );
    });
  });

  afterAll(async () => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  });

  const stored = async (): Promise<WiktionaryPage[]> =>
    await dataSource
      .getRepository(WiktionaryPage)
      .find({ order: { word: "ASC" } });

  const storedWord = async (word: string): Promise<WiktionaryPage> =>
    await dataSource.getRepository(WiktionaryPage).findOneByOrFail({ word });

  const positions = (): unknown[] =>
    info.mock.calls
      .filter(([message]) => message === "📍 Reached position")
      .map((call) => call[2]?.["position"]);

  it("stores a row for every listed word", async () => {
    await command.run([], { end: "amo" });

    const pages = await stored();
    expect(pages.map((page) => page.word)).toStrictEqual([
      "altior",
      "altissimus",
      "amandus",
      "amans",
      "amatus",
      "amo",
    ]);
    expect(pages.at(-1)).toMatchObject({
      category: "lemma",
      href: "https://en.wiktionary.org/wiki/amo#Latin",
    });
    expect(pages.at(-1)?.html).toContain("<p>amo</p>");
  });

  it("replaces the row on a second run", async () => {
    await command.run([], { end: "lemma/amo", start: "lemma/amo" });
    const first = await storedWord("amo");
    answers["amo"] = () => new Response(article("loved"));

    await command.run([], { end: "lemma/amo", start: "lemma/amo" });

    const second = await storedWord("amo");
    expect(second.id).toBe(first.id);
    expect(second.html).toContain("loved");
    expect(second.updatedAt.getTime()).toBeGreaterThan(
      first.updatedAt.getTime(),
    );
    await expect(stored()).resolves.toHaveLength(1);
  });

  it.each([
    ["the fetch fails", () => new Response("", { status: 500 })],
    ["the page has no Latin section", () => new Response("<p>gone</p>")],
  ])("keeps the stored row when %s", async (_name, answer) => {
    await command.run([], { end: "lemma/amo", start: "lemma/amo" });
    const first = await storedWord("amo");
    answers["amo"] = answer;

    // With a second word: a run that stored nothing would fail.
    await command.run([], { end: "lemma/aqua", start: "lemma/amo" });

    await expect(storedWord("amo")).resolves.toStrictEqual(first);
  });

  it("starts in the named category at the word and reads the later ones whole", async () => {
    await command.run([], { start: "participle/amans" });

    expect(positions()).toStrictEqual([
      "participle/amans",
      "participle/amatus",
      "superlative/altissimus",
    ]);
  });

  it("stops after its own word, in every category or the one named", async () => {
    await command.run([], { end: "amans" });

    expect(positions()).toStrictEqual([
      "comparative/altior",
      "participle/amandus",
      "participle/amans",
      "superlative/altissimus",
    ]);

    info.mockClear();
    await command.run([], { end: "participle/amans" });

    expect(positions()).toStrictEqual([
      "comparative/altior",
      "lemma/amo",
      "lemma/aqua",
      "participle/amandus",
      "participle/amans",
    ]);
  });

  it("logs each position before its work, and resumes there to the same rows", async () => {
    await command.run([]);
    const whole = await stored();
    const all = positions();
    await dataSource.query("DELETE FROM lexico.wiktionary_pages");

    await command.run([], { end: "participle/amans" });
    info.mockClear();
    await command.run([], { start: "participle/amans" });

    expect(positions()).toStrictEqual(
      all.slice(all.indexOf("participle/amans")),
    );
    const rows = (pages: WiktionaryPage[]): unknown[] =>
      pages.map(({ category, href, html, word }) => ({
        category,
        href,
        html,
        word,
      }));
    expect(rows(await stored())).toStrictEqual(rows(whole));
  });

  it("stores a page holding a NUL character without it", async () => {
    answers["amo"] = () => new Response(article("lo\u0000ve\u0000"));

    await command.run([], { end: "lemma/amo", start: "lemma/amo" });

    const page = await storedWord("amo");

    expect(page.html).toContain("<p>love</p>");
  });

  it("stops at a category it cannot list, with nothing logged past it", async () => {
    failing = "Latin_lemmas";

    await expect(command.run([])).rejects.toThrow("HTTP 503");

    expect(positions()).toStrictEqual(["comparative/altior"]);
  });

  it("stops at a page it cannot save, where a restart covers the rest", async () => {
    await dataSource.query(
      "ALTER TABLE lexico.wiktionary_pages ADD CONSTRAINT refused CHECK (word <> 'amans') NOT VALID",
    );
    try {
      await expect(command.run([])).rejects.toThrow("refused");
    } finally {
      await dataSource.query(
        "ALTER TABLE lexico.wiktionary_pages DROP CONSTRAINT refused",
      );
    }
    const last = String(positions().at(-1));

    expect(last).toBe("participle/amans");

    await command.run([], { start: last });

    await expect(stored()).resolves.toHaveLength(7);
  });

  it("fails a run that stored nothing, as when the site refuses it", async () => {
    for (const word of Object.values(LISTINGS).flat()) {
      answers[word] = () => new Response("", { status: 403 });
    }

    await expect(command.run([])).rejects.toThrow(
      "Every fetch failed (7), so nothing of wiktionary was stored",
    );
  });

  it("refuses a category it does not know", async () => {
    await expect(command.run([], { start: "verbs/amo" })).rejects.toThrow(
      'Unknown category "verbs" in position "verbs/amo"',
    );
  });
});
