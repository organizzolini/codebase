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
  LexicoDatabaseModule,
  LibraryText,
  WiktionaryPage,
} from "@codebase/lexico-db";
import { LoggerModule, LoggerService } from "@codebase/observability";

import { startDatabaseServer } from "../../../testing/database-server";
import { wiktionaryHtml } from "../../../testing/wiktionary";
import { LexemesService } from "../lexemes/lexemes.service";
import { DictionaryCommand } from "../lexico-ingestion/modules/dictionary/dictionary.command";
import { DictionaryModule } from "../lexico-ingestion/modules/dictionary/dictionary.module";
import { LiteratureCommand } from "../lexico-ingestion/modules/literature/literature.command";
import { LiteratureModule } from "../lexico-ingestion/modules/literature/literature.module";
import { LiteratureService } from "../lexico-ingestion/modules/literature/literature.service";

import type { DatabaseServer } from "../../../testing/database-server";
import type { TestingModule } from "@nestjs/testing";
import type { MockInstance } from "vitest";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const WORDS = ["alpha", "beta", "gamma"];
/** One author, so nothing between its texts reaches the database. */
const TEXTS = ["a/x", "a/y", "a/z"];

/** Whether the database restarts before the item that lost it ends. */
const FAILURES = [
  ["stays down", false],
  ["restarts before the next item", true],
] as const;

describe("a database failure", { timeout: 120_000 }, () => {
  let database: DatabaseServer;
  let application: TestingModule;
  let dataSource: DataSource;
  let info: MockInstance<LoggerService["info"]>;

  beforeAll(async () => {
    database = await startDatabaseServer();
    for (const [name, value] of Object.entries(database.environment)) {
      vi.stubEnv(name, value);
    }
    application = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }),
        LexicoDatabaseModule,
        LoggerModule,
        DictionaryModule,
        LiteratureModule,
      ],
    }).compile();
    dataSource = application.get(DataSource, { strict: false });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await database.restart();
    for (const table of [
      "tokens",
      "lines",
      "texts",
      "authors",
      "library_texts",
      "lexemes",
      "words",
      "wiktionary_pages",
    ]) {
      await dataSource.query(`DELETE FROM lexico.${table}`);
    }
    vi.restoreAllMocks();
    info = vi.spyOn(LoggerService.prototype, "info");
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await application.close();
    await database.stop();
  });

  const lastPosition = (): string =>
    String(
      info.mock.calls
        .findLast(([message]) => message === "📍 Reached position")
        ?.at(2)?.["position" as never],
    );

  /** Kills the database the first time `isAt` answers true. */
  const createFailure = (
    isRestarted: boolean,
  ): ((isAt: boolean) => Promise<void>) => {
    let isDone = false;
    return async (isAt: boolean): Promise<void> => {
      if (isDone || !isAt) return;
      isDone = true;
      database.kill();
      if (isRestarted) await database.restart();
    };
  };

  it.each(FAILURES)(
    "stops the dictionary when it %s, and a restart covers the rest",
    async (_name, isRestarted) => {
      await dataSource.getRepository(WiktionaryPage).insert(
        WORDS.map((word) => ({
          category: "lemma",
          href: `/wiki/${word}`,
          html: wiktionaryHtml(word, { headword: word, meaning: word }),
          word,
        })),
      );
      const command = application.get(DictionaryCommand, { strict: false });
      const lexemes = application.get(LexemesService, { strict: false });
      const save = lexemes.saveParsedLexeme.bind(lexemes);
      const failure = createFailure(isRestarted);
      // Inside the word's transaction, which the lost connection takes with it.
      vi.spyOn(lexemes, "saveParsedLexeme").mockImplementation(
        async (lexeme, manager) => {
          await failure(lexeme.lemma === "beta");
          return await save(lexeme, manager);
        },
      );
      const lemmas = async (): Promise<unknown[]> =>
        await dataSource.query(
          "SELECT lemma FROM lexico.lexemes ORDER BY lemma",
        );

      await expect(command.ingestAll()).rejects.toThrow(Error);

      expect(lastPosition()).toBe("beta");

      await database.restart();

      await expect(lemmas()).resolves.toStrictEqual([{ lemma: "alpha" }]);

      await command.ingestAll(lastPosition());

      await expect(lemmas()).resolves.toStrictEqual(
        WORDS.map((lemma) => ({ lemma })),
      );
    },
  );

  it.each(FAILURES)(
    "stops the literature when it %s, and a restart covers the rest",
    async (_name, isRestarted) => {
      for (const text of TEXTS) {
        const [author = "", path = ""] = text.split("/");
        await dataSource.getRepository(LibraryText).insert({
          author,
          content: `# ${text}\n\ncano, ${author}\n`,
          path,
          source: "perseus",
        });
      }
      const command = application.get(LiteratureCommand, { strict: false });
      const service = application.get(LiteratureService, { strict: false });
      const upsertTokens = (
        Reflect.get(service, "upsertTokens") as (
          ...values: unknown[]
        ) => Promise<void>
      ).bind(service);
      const failure = createFailure(isRestarted);
      let written = 0;
      // Inside the second text's transaction, after its lines.
      Reflect.set(service, "upsertTokens", async (...values: unknown[]) => {
        await failure(++written === 2);
        await upsertTokens(...values);
      });
      const storedTexts = async (): Promise<unknown[]> =>
        await dataSource.query(
          `SELECT t.slug, count(k.id)::int > 0 AS "hasTokens"
           FROM lexico.texts t LEFT JOIN lexico.tokens k ON k.text_id = t.id
           GROUP BY t.slug ORDER BY t.slug`,
        );
      const whole = TEXTS.map((slug) => ({ hasTokens: true, slug }));

      try {
        await expect(command.run([], {})).rejects.toThrow(Error);

        expect(lastPosition()).toBe("a/y");

        await database.restart();

        await expect(storedTexts()).resolves.toStrictEqual(whole.slice(0, 1));

        await command.run([], { start: lastPosition() });

        await expect(storedTexts()).resolves.toStrictEqual(whole);
      } finally {
        Reflect.deleteProperty(service, "upsertTokens");
      }
    },
  );
});
