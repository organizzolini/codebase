import { createMock } from "@golevelup/ts-vitest";
import { ConfigModule } from "@nestjs/config";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import "reflect-metadata";

import {
  Author,
  DataSource,
  Lexeme,
  LEXICO_DATABASE_MIGRATIONS,
  LexicoDatabaseModule,
  Line,
  Text,
  Token,
  Word,
  WordLexeme,
} from "@codebase/lexico-db";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { LexemeFrequencyService } from "./lexeme-frequency.service";

import type { LoggerService } from "@codebase/observability";
import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { TestingModule } from "@nestjs/testing";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

const logger = createMock<LoggerService>();

let application: TestingModule;
let container: StartedPostgresContainer;
let dataSource: DataSource;
let author: Author;
let line: Line;
let text: Text;
let tokenCount = 0;

async function addLexeme(lemma: string): Promise<Lexeme> {
  return dataSource
    .getRepository(Lexeme)
    .save(
      Object.assign(new Lexeme(), { lemma, partOfSpeech: "verb" as const }),
    );
}

async function addToken(word: Word, inText: Text = text): Promise<Token> {
  tokenCount += 1;
  return dataSource.getRepository(Token).save(
    Object.assign(new Token(), {
      author,
      data: word.data,
      index: tokenCount,
      isPunctuation: false,
      line,
      text: inText,
      word,
    }),
  );
}

async function addWord(
  data: string,
  ...lexemes: readonly Lexeme[]
): Promise<Word> {
  const word = await dataSource
    .getRepository(Word)
    .save(Object.assign(new Word(), { data }));
  await dataSource
    .getRepository(WordLexeme)
    .save(
      lexemes.map((lexeme) =>
        Object.assign(new WordLexeme(), { lexeme, word }),
      ),
    );
  return word;
}

async function readFrequency(lexeme: Lexeme): Promise<number> {
  const stored = await dataSource
    .getRepository(Lexeme)
    .findOneOrFail({ where: { id: lexeme.id }, withDeleted: true });
  return stored.frequency;
}

/** Refreshes the frequencies, answering the count of changed lemmas it logs. */
async function refresh(): Promise<unknown> {
  await new LexemeFrequencyService(dataSource.manager, logger).refresh();
  return logger.info.mock.lastCall?.[2];
}

describe(LexemeFrequencyService, () => {
  beforeAll(async (): Promise<void> => {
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
      ],
    }).compile();
    dataSource = application.get(DataSource, { strict: false });
    author = await dataSource
      .getRepository(Author)
      .save(Object.assign(new Author(), { name: "Ovid", slug: "ovid" }));
    text = await dataSource
      .getRepository(Text)
      .save(
        Object.assign(new Text(), { author, slug: "ovid/a", title: "Poems" }),
      );
    line = await dataSource.getRepository(Line).save(
      Object.assign(new Line(), {
        author,
        data: "arma",
        index: 0,
        label: "1",
        text,
      }),
    );
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  afterAll(async (): Promise<void> => {
    vi.unstubAllEnvs();
    await application.close();
    await container.stop();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it("counts a shared spelling for every lemma, and writes only changes", async () => {
    const be = await addLexeme("sum");
    const consume = await addLexeme("edō");
    const unused = await addLexeme("unused");
    const est = await addWord("est", be, consume);
    await addToken(est);
    await addToken(await addWord("sunt", be));

    await expect(refresh()).resolves.toStrictEqual({ changedLexemes: 2 });
    await expect(readFrequency(be)).resolves.toBe(2);
    await expect(readFrequency(consume)).resolves.toBe(1);
    await expect(readFrequency(unused)).resolves.toBe(0);
    await expect(refresh()).resolves.toStrictEqual({ changedLexemes: 0 });
  });

  it("resets a lemma whose last token went to 0", async () => {
    const lexeme = await addLexeme("eō");
    const token = await addToken(await addWord("it", lexeme));
    await refresh();

    await dataSource.getRepository(Token).delete(token.id);

    await expect(refresh()).resolves.toStrictEqual({ changedLexemes: 1 });
    await expect(readFrequency(lexeme)).resolves.toBe(0);
  });

  it("leaves out soft-deleted tokens, texts, words, and links", async () => {
    const lexeme = await addLexeme("canto");
    const word = await addWord("cantor", lexeme);
    const replaced = await dataSource
      .getRepository(Text)
      .save(
        Object.assign(new Text(), { author, slug: "ovid/b", title: "Part 1" }),
      );
    await addToken(word);
    await addToken(word, replaced);
    const token = await addToken(word);
    const deletedWord = await addWord("cant", lexeme);
    await addToken(deletedWord);
    const unlinked = await addWord("cantata", lexeme);
    await addToken(unlinked);

    await dataSource.getRepository(Token).softDelete(token.id);
    await dataSource.getRepository(Text).softDelete(replaced.id);
    await dataSource.getRepository(Word).softDelete(deletedWord.id);
    await dataSource
      .getRepository(WordLexeme)
      .softDelete({ word: { id: unlinked.id } });
    await refresh();

    await expect(readFrequency(lexeme)).resolves.toBe(1);
  });
});
