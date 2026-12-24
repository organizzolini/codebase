import { createHash } from "node:crypto";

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
  DailyQuotaExhaustedError,
  InferenceService,
} from "@codebase/inference";
import {
  DataSource,
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
} from "@codebase/lexico-db";
import { LoggerService } from "@codebase/observability";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { EmbeddingsCommand } from "./embeddings.command";
import { EmbeddingsModule } from "./embeddings.module";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";
import type { MockInstance } from "vitest";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

/** Stands for a text in a vector's first number. */
const fingerprint = (text: string): number =>
  createHash("sha256").update(text).digest().readUInt16BE(0);

const vectorFor = (text: string, width = 512): number[] => [
  fingerprint(text),
  ...Array.from<number>({ length: width - 1 }).fill(0),
];

const embed = vi.fn<InferenceService["embed"]>();

/** Answers every request with each text's own vector, `width` numbers long. */
const answerOf =
  (width?: number): InferenceService["embed"] =>
  async (model, texts) =>
    await Promise.resolve({
      output: { model, vectors: texts.map((text) => vectorFor(text, width)) },
      usage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
    });

const answer = answerOf();

/** The texts of every request, in order. */
const requested = (): string[][] => embed.mock.calls.map(([, texts]) => texts);

describe("embeddings command", { timeout: 60_000 }, () => {
  let container: StartedPostgresContainer;
  let application: TestingModule;
  let dataSource: DataSource;
  let command: EmbeddingsCommand;
  let info: MockInstance<LoggerService["info"]>;
  let warn: MockInstance<LoggerService["warn"]>;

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
        EmbeddingsModule,
      ],
    })
      .overrideProvider(InferenceService)
      .useValue({ embed })
      .compile();
    dataSource = application.get(DataSource, { strict: false });
    command = application.get(EmbeddingsCommand, { strict: false });
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  beforeEach(async () => {
    await dataSource.query("DELETE FROM lexico.lexemes");
    vi.stubEnv("OPENROUTER_API_KEY", "key");
    vi.stubEnv("OPENROUTER_EMBEDDING_MODEL", "first");
    vi.restoreAllMocks();
    embed.mockReset().mockImplementation(answer);
    info = vi.spyOn(LoggerService.prototype, "info");
    warn = vi.spyOn(LoggerService.prototype, "warn");
  });

  afterAll(async () => {
    await application.close();
    await container.stop();
    vi.unstubAllEnvs();
  });

  async function addLemma(
    lemma: string,
    translations: readonly string[],
    id: null | string = null,
  ): Promise<void> {
    const [row] = await dataSource.query<{ id: string }[]>(
      `INSERT INTO lexico.lexemes (id, lemma, part_of_speech)
       VALUES (coalesce($1::uuid, uuidv7()), $2, 'noun') RETURNING id`,
      [id, lemma],
    );
    for (const translation of translations) {
      await dataSource.query(
        "INSERT INTO lexico.translations (lexeme_id, data) VALUES ($1, $2)",
        [row?.id, translation],
      );
    }
  }

  /** `count` lemmas, each with one translation. */
  async function addLemmas(count: number): Promise<void> {
    await dataSource.query(
      `INSERT INTO lexico.lexemes (lemma, part_of_speech)
       SELECT 'lemma' || n, 'noun' FROM generate_series(1, $1::int) AS n`,
      [count],
    );
    await dataSource.query(
      `INSERT INTO lexico.translations (lexeme_id, data)
       SELECT id, 'meaning of ' || lemma FROM lexico.lexemes`,
    );
  }

  async function stored(): Promise<
    { first: number; lemma: string; model: string; textHash: string }[]
  > {
    return dataSource.query(
      `SELECT lemma, model, text_hash AS "textHash", embedding[1]::int AS first
       FROM lexico.lexeme_embeddings
       JOIN lexico.lexemes ON lexemes.id = lexeme_embeddings.lexeme_id
       ORDER BY lemma`,
    );
  }

  it("embeds a lemma's translations in their stored order, with a hash of that text", async () => {
    await addLemma("amor", ["love", "affection"]);

    await command.run();

    expect(embed).toHaveBeenCalledExactlyOnceWith(
      "first",
      ["love; affection"],
      { dimensions: 512 },
    );
    await expect(stored()).resolves.toStrictEqual([
      {
        first: fingerprint("love; affection"),
        lemma: "amor",
        model: "first",
        textHash: createHash("sha256")
          .update("love; affection")
          .digest("base64"),
      },
    ]);
  });

  it("skips untranslated, blank, and soft-deleted lemmas and translations", async () => {
    await addLemma("amor", ["love", "", "gone"]);
    await addLemma("odium", []);
    await addLemma("rosa", [" "]);
    await addLemma("lux", ["light"]);
    await dataSource.query(
      "UPDATE lexico.translations SET deleted_at = now() WHERE data = 'gone'",
    );
    await dataSource.query(
      "UPDATE lexico.lexemes SET deleted_at = now() WHERE lemma = 'lux'",
    );

    await command.run();

    expect(requested()).toStrictEqual([["love"]]);
  });

  it("asks nothing when every vector is current", async () => {
    await addLemma("amor", ["love"]);
    await command.run();
    embed.mockClear();

    await command.run();

    expect(embed).not.toHaveBeenCalled();
  });

  it("embeds again a changed text", async () => {
    await addLemma("amor", ["love"]);
    await addLemma("odium", ["hate"]);
    await command.run();
    embed.mockClear();
    await dataSource.query(
      "UPDATE lexico.translations SET data = 'loathing' WHERE data = 'hate'",
    );

    await command.run();

    expect(requested()).toStrictEqual([["loathing"]]);
    await expect(stored()).resolves.toMatchObject([
      { first: fingerprint("love"), lemma: "amor" },
      { first: fingerprint("loathing"), lemma: "odium" },
    ]);
  });

  it("embeds again every vector of another model, storing the configured name", async () => {
    await addLemma("amor", ["love"]);
    await command.run();
    vi.stubEnv("OPENROUTER_EMBEDDING_MODEL", "second");
    embed.mockImplementation(async (model, texts, options) => {
      const result = await answer(model, texts, options);
      return { ...result, output: { ...result.output, model: "dated-slug" } };
    });

    await command.run();

    expect(requested()).toStrictEqual([["love"], ["love"]]);
    await expect(stored()).resolves.toMatchObject([{ model: "second" }]);
  });

  it("removes the vector of a lemma whose translations are all gone", async () => {
    await addLemma("amor", ["love"]);
    await addLemma("odium", ["hate"]);
    await command.run();
    await dataSource.query(
      "UPDATE lexico.translations SET deleted_at = now() WHERE data = 'hate'",
    );

    await command.run();

    await expect(stored()).resolves.toMatchObject([{ lemma: "amor" }]);
  });

  it("cuts a long text at a whole translation", async () => {
    const [first, second, third] = ["a", "b", "c"].map((letter) =>
      letter.repeat(3000),
    ) as [string, string, string];
    await addLemma("amor", [first, second, third]);
    await addLemma("odium", ["d".repeat(9000), "hate"]);

    await command.run();

    expect(requested()).toStrictEqual([
      [`${first}; ${second}`, "d".repeat(8000)],
    ]);
  });

  it("gives each vector to its own lemma, whatever order the table holds", async () => {
    for (const [index, lemma] of ["c", "b", "a"].entries()) {
      await addLemma(
        lemma,
        [`meaning of ${lemma}`],
        `00000000-0000-7000-8000-00000000000${3 - index}`,
      );
    }

    await command.run();

    await expect(stored()).resolves.toMatchObject(
      ["a", "b", "c"].map((lemma) => ({
        first: fingerprint(`meaning of ${lemma}`),
        lemma,
      })),
    );
  });

  it("saves each batch of 500, and resumes a stopped run without repeating", async () => {
    await addLemmas(501);
    embed
      .mockImplementationOnce(answer)
      .mockRejectedValueOnce(new Error("socket hang up"));

    await expect(command.run()).rejects.toThrow("socket hang up");

    await expect(stored()).resolves.toHaveLength(500);
    expect(warn).toHaveBeenCalledWith(expect.any(String), undefined, {
      done: 500,
      left: 1,
    });
    expect(info).toHaveBeenCalledWith(expect.any(String), undefined, {
      batch: 1,
      batches: 2,
      done: 500,
      left: 1,
    });

    embed.mockClear();
    await command.run();

    expect(requested().map((texts) => texts.length)).toStrictEqual([1]);
    await expect(stored()).resolves.toHaveLength(501);
  });

  it("ends cleanly when the day's requests are spent", async () => {
    await addLemmas(501);
    embed
      .mockImplementationOnce(answer)
      .mockRejectedValueOnce(new DailyQuotaExhaustedError(1000));

    await expect(command.run()).resolves.toBeUndefined();

    await expect(stored()).resolves.toHaveLength(500);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("tomorrow"),
      undefined,
      { done: 500, left: 1 },
    );
  });

  it("refuses vectors of another width, naming the model", async () => {
    await addLemma("amor", ["love"]);
    embed.mockImplementation(answerOf(4096));

    await expect(command.run()).rejects.toThrow(
      "first returned a vector of 4096 numbers, not 512",
    );

    await expect(stored()).resolves.toStrictEqual([]);
  });

  it.each(["OPENROUTER_API_KEY", "OPENROUTER_EMBEDDING_MODEL"])(
    "refuses at once without %s",
    async (name) => {
      await addLemma("amor", ["love"]);
      vi.stubEnv(name, undefined);

      await expect(command.run()).rejects.toThrow(`Set ${name} `);

      expect(embed).not.toHaveBeenCalled();
    },
  );
});
