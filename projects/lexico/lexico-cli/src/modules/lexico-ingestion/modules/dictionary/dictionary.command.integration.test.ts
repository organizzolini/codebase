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

import { wiktionaryHtml } from "../../../../../testing/wiktionary";

import { DictionaryCommand } from "./dictionary.command";
import { DictionaryModule } from "./dictionary.module";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";
import type { MockInstance } from "vitest";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const PAGES: readonly (readonly [word: string, html: string])[] = [
  [
    "Amor",
    wiktionaryHtml("Amor", {
      heading: "Proper noun",
      headword: "Amor",
      meaning: "Cupid",
    }),
  ],
  [
    "amor",
    wiktionaryHtml("amor", {
      forms: ["amor", "amōrēs"],
      headword: "amor",
      meaning: "love",
    }),
  ],
  [
    "aqua",
    wiktionaryHtml("aqua", {
      headword: "aqua",
      meaning: "synonym of",
      reference: "roma",
    }),
  ],
  [
    "Roma",
    wiktionaryHtml("Roma", {
      heading: "Proper noun",
      headword: "Rōma",
      meaning: "Rome",
    }),
  ],
];

describe("dictionary command", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let application: TestingModule;
  let dataSource: DataSource;
  let command: DictionaryCommand;
  let info: MockInstance<LoggerService["info"]>;

  beforeAll(async () => {
    container = await startPostgresContainer({
      analytical: true,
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
        DictionaryModule,
      ],
    }).compile();
    dataSource = application.get(DataSource, { strict: false });
    command = application.get(DictionaryCommand, { strict: false });
    await dataSource.getRepository(WiktionaryPage).insert(
      PAGES.map(([word, html]) => ({
        category: "lemma",
        href: `/wiki/${word}`,
        html,
        word,
      })),
    );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await dataSource.query("DELETE FROM lexico.lexemes");
    await dataSource.query("DELETE FROM lexico.words");
    vi.restoreAllMocks();
    info = vi.spyOn(LoggerService.prototype, "info");
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  });

  const positions = (): unknown[] =>
    info.mock.calls
      .filter(([message]) => message === "📍 Reached position")
      .map((call) => call[2]?.["position"]);

  /** Every lexeme with its translations and the words that spell it. */
  const dictionary = async (): Promise<unknown[]> =>
    await dataSource.query(
      `SELECT l.lemma, l.disambiguator, l.part_of_speech,
         (SELECT array_agg(t.data ORDER BY t.data)
            FROM lexico.translations t WHERE t.lexeme_id = l.id) AS translations,
         (SELECT array_agg(w.data ORDER BY w.data)
            FROM lexico.word_lexemes j JOIN lexico.words w ON w.id = j.word_id
            WHERE j.lexeme_id = l.id) AS words
       FROM lexico.lexemes l ORDER BY l.lemma, l.disambiguator`,
    );

  it("numbers a capitalized page above its lowercase twin", async () => {
    await command.ingestAll("Amor", "amor");

    await expect(dictionary()).resolves.toMatchObject([
      { disambiguator: "0", lemma: "amor", translations: ["Love"] },
      { disambiguator: "10", lemma: "amor", translations: ["Cupid"] },
    ]);
  });

  it("follows a reference to a page stored capitalized", async () => {
    await command.ingestAll("aqua", "aqua");

    await expect(dictionary()).resolves.toMatchObject([
      { lemma: "aqua", translations: ["Rome", "Synonym of roma"] },
      { lemma: "roma", translations: ["Rome"] },
    ]);
    expect(positions()).toStrictEqual(["aqua"]);
  });

  it("reads every word between ends that are not stored words", async () => {
    await command.ingestAll("am", "az");

    expect(positions()).toStrictEqual(["Amor", "amor", "aqua"]);
  });

  it("resumes at the last logged position to the same dictionary", async () => {
    await command.ingestAll();
    const whole = await dictionary();
    expect(positions()).toStrictEqual(["Amor", "amor", "aqua", "Roma"]);
    await dataSource.query("DELETE FROM lexico.lexemes");
    await dataSource.query("DELETE FROM lexico.words");

    await command.ingestAll(undefined, "aqua");
    await command.ingestAll("aqua");

    await expect(dictionary()).resolves.toStrictEqual(whole);
  });
});
