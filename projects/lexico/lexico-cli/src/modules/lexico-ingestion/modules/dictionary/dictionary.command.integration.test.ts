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
import { TranslationsService } from "../../../lexemes/modules/translations/translations.service";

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
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await dataSource.query("DELETE FROM lexico.lexemes");
    await dataSource.query("DELETE FROM lexico.words");
    vi.restoreAllMocks();
    info = vi.spyOn(LoggerService.prototype, "info");
    await store(PAGES);
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  });

  type Pages = readonly (readonly [word: string, html: string])[];

  /** Replaces every stored page with `pages`. */
  const store = async (pages: Pages): Promise<void> => {
    await dataSource.query("DELETE FROM lexico.wiktionary_pages");
    await dataSource.getRepository(WiktionaryPage).insert(
      pages.map(([word, html]) => ({
        category: "lemma",
        href: `/wiki/${word}`,
        html,
        word,
      })),
    );
  };

  const clear = async (): Promise<void> => {
    await dataSource.query("DELETE FROM lexico.lexemes");
    await dataSource.query("DELETE FROM lexico.words");
  };

  /** How many rows each table holds, and how many belong to no lexeme. */
  const rowCounts = async (): Promise<Record<string, string>> => {
    const [counts] = await dataSource.query<Record<string, string>[]>(
      `SELECT ${[
        "lexemes",
        "translations",
        "principal_parts",
        "pronunciations",
        "inflections",
        "forms",
        "words",
        "word_lexemes",
        "word_forms",
      ]
        .map((table) => `(SELECT count(*) FROM lexico.${table}) AS ${table}`)
        .join(", ")},
       (SELECT count(*) FROM lexico.translations WHERE lexeme_id IS NULL)
       + (SELECT count(*) FROM lexico.principal_parts WHERE lexeme_id IS NULL)
       + (SELECT count(*) FROM lexico.pronunciations WHERE lexeme_id IS NULL)
       + (SELECT count(*) FROM lexico.inflections WHERE lexeme_id IS NULL)
         AS orphans`,
    );
    return { ...counts };
  };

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
    await clear();

    await command.ingestAll(undefined, "aqua");
    await command.ingestAll("aqua");

    await expect(dictionary()).resolves.toStrictEqual(whole);
  });

  it("adds no row when a range is ingested again", async () => {
    await command.ingestAll();
    const counts = await rowCounts();

    await command.ingestAll();

    await expect(rowCounts()).resolves.toStrictEqual(counts);
    expect(counts).toMatchObject({ orphans: "0" });
  });

  it("drops what a changed page no longer says", async () => {
    const page = (genitive: string | undefined, meaning: string): Pages => [
      [
        "amor",
        wiktionaryHtml("amor", {
          headword: "amor",
          meaning,
          ...(genitive ? { genitive } : {}),
        }),
      ],
    ];
    await store(page(undefined, "affection"));
    await command.ingestAll();
    const [fresh, rows] = [await rowCounts(), await dictionary()];
    await clear();
    await store(page("amōris", "love"));
    await command.ingestAll();

    await store(page(undefined, "affection"));
    await command.ingestAll();

    // Words spelling the dropped principal part stay linked, so only rows of the lexeme are counted.
    const after = await rowCounts();
    for (const table of ["lexemes", "translations", "principal_parts"]) {
      expect(after[table]).toBe(fresh[table]);
    }
    expect(rows).toMatchObject([{ translations: ["Affection"] }]);
    await expect(dictionary()).resolves.toMatchObject([
      { translations: ["Affection"] },
    ]);
  });

  it("ingests a stored title with a diacritic, not its plain twin", async () => {
    await store([
      ["aër", wiktionaryHtml("aër", { headword: "āēr", meaning: "air" })],
    ]);

    await command.ingestAll();

    await expect(dictionary()).resolves.toMatchObject([
      { lemma: "aer", translations: ["Air"] },
    ]);
  });

  const synonymPage = (
    word: string,
    reference: string,
  ): readonly [string, string] => [
    word,
    wiktionaryHtml(word, {
      headword: word,
      meaning: "synonym of",
      reference,
    }),
  ];

  it.each([
    ["translations", 0],
    ["second lexeme", 1],
  ])(
    "matches an unstopped run after stopping before a referenced word's %s",
    async (_name, disambiguator) => {
      await store([
        synonymPage("aqua", "roma"),
        [
          "Roma",
          wiktionaryHtml(
            "Roma",
            { heading: "Verb", headword: "Rōma", meaning: "roam" },
            { headword: "Rōma", meaning: "Rome" },
          ),
        ],
      ]);
      await command.ingestAll();
      const [rows, counts] = [await dictionary(), await rowCounts()];
      await clear();
      const translations = application.get(TranslationsService, {
        strict: false,
      });
      const prepare =
        translations.prepareTranslationsForSave.bind(translations);
      const save = vi.spyOn(translations, "prepareTranslationsForSave");
      save.mockImplementation((saved, parsed) => {
        if (
          saved.lemma.toLowerCase() === "roma" &&
          saved.disambiguator % 10 === disambiguator
        ) {
          throw new Error("stopped");
        }
        return prepare(saved, parsed);
      });
      await command.ingestAll(undefined, "aqua");
      expect(save.mock.results.some((result) => result.type === "throw")).toBe(
        true,
      );
      save.mockRestore();

      await command.ingestAll("aqua");

      await expect(dictionary()).resolves.toStrictEqual(rows);
      await expect(rowCounts()).resolves.toStrictEqual(counts);
    },
  );

  it("ends on words that name each other", async () => {
    await store([synonymPage("aqua", "roma"), synonymPage("roma", "aqua")]);

    await command.ingestAll();
    const rows = await dictionary();
    await command.ingestAll("roma");

    expect(rows).toMatchObject([{ lemma: "aqua" }, { lemma: "roma" }]);
    await expect(dictionary()).resolves.toStrictEqual(rows);
  });

  it("copies from a referenced lexeme that has no page", async () => {
    await store([synonymPage("aqua", "hic")]);
    await dataSource.query(
      `WITH hic AS (
         INSERT INTO lexico.lexemes (lemma, part_of_speech)
         VALUES ('hic', 'noun') RETURNING id
       )
       INSERT INTO lexico.translations (data, lexeme_id)
       SELECT 'This', id FROM hic`,
    );

    await command.ingestAll();

    await expect(dictionary()).resolves.toMatchObject([
      { lemma: "aqua", translations: ["Synonym of hic", "This"] },
      { lemma: "hic", translations: ["This"] },
    ]);
  });
});
