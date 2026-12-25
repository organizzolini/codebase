import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import "reflect-metadata";

import {
  DataSource,
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
  WiktionaryPage,
} from "@codebase/lexico-db";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { WiktionaryPagesModule } from "./wiktionary-pages.module";
import { WiktionaryPagesService } from "./wiktionary-pages.service";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** In the order the dictionary reads them. */
const WORDS = ["Amor", "amor", "aqua", "Roma", "-que"].toSorted((a, b) => {
  const [left, right] = [a.toLowerCase(), b.toLowerCase()];
  if (left !== right) return left < right ? -1 : 1;
  return a < b ? -1 : 1;
});

describe("wiktionary pages", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let application: TestingModule;
  let pages: WiktionaryPagesService;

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
        WiktionaryPagesModule,
      ],
    }).compile();
    pages = application.get(WiktionaryPagesService, { strict: false });
    await application
      .get(DataSource, { strict: false })
      .getRepository(WiktionaryPage)
      .insert(
        WORDS.toReversed().map((word) => ({
          category: "lemma",
          href: `/wiki/${word}`,
          html: word,
          word,
        })),
      );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async () => {
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  });

  it("orders words by their lowercase form, then by themselves", async () => {
    await expect(pages.findWords({})).resolves.toStrictEqual(WORDS);
    expect(WORDS).toStrictEqual(["-que", "Amor", "amor", "aqua", "Roma"]);
  });

  it.each([
    [{ start: "amor" }, ["amor", "aqua", "Roma"]],
    [{ start: "Amor" }, ["Amor", "amor", "aqua", "Roma"]],
    [{ end: "Amor" }, ["-que", "Amor"]],
    [{ end: "amor" }, ["-que", "Amor", "amor"]],
    [{ end: "b", start: "am" }, ["Amor", "amor", "aqua"]],
    [{ end: "az", start: "ap" }, ["aqua"]],
    [{ end: "aqua", start: "roma" }, []],
  ])("reads every word of %o", async (range, words) => {
    await expect(pages.findWords(range)).resolves.toStrictEqual(words);
    await expect(pages.countWords(range)).resolves.toBe(words.length);
  });

  it("reads a range a few words at a time", async () => {
    const range = { end: "aqua", limit: 2 };

    await expect(pages.findWords(range)).resolves.toStrictEqual([
      "-que",
      "Amor",
    ]);
    await expect(
      pages.findWords({ ...range, after: "Amor" }),
    ).resolves.toStrictEqual(["amor", "aqua"]);
    await expect(
      pages.findWords({ ...range, after: "aqua" }),
    ).resolves.toStrictEqual([]);
  });

  it.each([
    ["amor", "amor"],
    ["Amor", "Amor"],
    ["AMOR", "amor"],
    ["roma", "Roma"],
  ])("finds the page of %s as %s", async (word, found) => {
    await expect(pages.findPage(word)).resolves.toMatchObject({ word: found });
  });

  it("finds no page for a word not stored", async () => {
    await expect(pages.findPage("bellum")).resolves.toBeNull();
  });

  it("says whether a word is stored as written", async () => {
    await expect(pages.hasPage("amor")).resolves.toBe(true);
    await expect(pages.hasPage("roma")).resolves.toBe(false);
  });

  it("reads words in order, and by any capitals, through the index", async () => {
    const dataSource = application.get(DataSource, { strict: false });
    await dataSource.query(
      `INSERT INTO lexico.wiktionary_pages (category, href, html, word)
       SELECT 'lemma', '/wiki/x' || n, 'x', 'x' || n
       FROM generate_series(1, 5000) AS n`,
    );
    await dataSource.query("ANALYZE lexico.wiktionary_pages");
    const log = vi.spyOn(dataSource.logger, "logQuery");
    await pages.findWords({ after: "x1", limit: 1000 });
    await pages.findPage("X4999");
    const queries = [...log.mock.calls];

    // The batch of words, and the search past the word as written.
    for (const [query, parameters] of [queries[0], queries[2]].flatMap((call) =>
      call ? [call] : [],
    )) {
      const plan = await dataSource.query<Record<string, string>[]>(
        `EXPLAIN ${query}`,
        parameters,
      );

      expect(JSON.stringify(plan)).toContain("wiktionary_pages_word_order");
    }
    expect(queries).toHaveLength(3);
  });
});
