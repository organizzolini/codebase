import { afterAll, beforeAll, describe, expect, it } from "vitest";
import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";
import { startPostgresContainer } from "@codebase/persistence/testing";

import {
  DATABASE_ENTITIES,
  LEXICO_DATABASE_MIGRATIONS,
} from "../../../database/data-source.constants";
import {
  Author,
  Line,
  Text,
  Token,
} from "../../../literature/literature.entities";
import { WordLexeme } from "../word/word-lexeme.entities";
import { Word } from "../word/word.entities";

import { Lexeme } from "./lexeme.entities";
import { refreshLexemeFrequencies } from "./lexeme.utilities";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { DataSource } from "typeorm";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

let container: StartedPostgresContainer | undefined;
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

async function refresh(): Promise<number> {
  return refreshLexemeFrequencies(dataSource.manager);
}

describe("lexeme first letter and frequency", () => {
  beforeAll(async (): Promise<void> => {
    container = await startPostgresContainer({
      analytical: true,
      migrations: [...LEXICO_DATABASE_MIGRATIONS],
      project: "lexico",
    });
    dataSource = createDataSource(
      {
        entities: [...DATABASE_ENTITIES],
        migrations: [...LEXICO_DATABASE_MIGRATIONS],
        project: "lexico",
      },
      { ...process.env, ...container.environment },
    );
    await dataSource.initialize();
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
    await dataSource.destroy();
    await container?.stop();
  }, CONTAINER_TIMEOUT_MILLISECONDS);

  it.each([
    ["amō", "a"],
    ["ōs", "o"],
    ["-que", "q"],
    ["Rosa", "r"],
    ["æger", "a"],
    ["Œconomia", "o"],
    ["ǣs", "a"],
  ])("files %s under %s", async (lemma, letter) => {
    const lexeme = await addLexeme(lemma);

    await expect(
      dataSource.getRepository(Lexeme).findOneByOrFail({ id: lexeme.id }),
    ).resolves.toMatchObject({ firstLetter: letter, frequency: 0 });
  });

  it("counts a shared spelling for every lemma, and writes only changes", async () => {
    const be = await addLexeme("sum");
    const consume = await addLexeme("edō");
    const unused = await addLexeme("unused");
    const est = await addWord("est", be, consume);
    await addToken(est);
    await addToken(await addWord("sunt", be));

    await expect(refresh()).resolves.toBe(2);
    await expect(readFrequency(be)).resolves.toBe(2);
    await expect(readFrequency(consume)).resolves.toBe(1);
    await expect(readFrequency(unused)).resolves.toBe(0);
    await expect(refresh()).resolves.toBe(0);
  });

  it("resets a lemma whose last token went to 0", async () => {
    const lexeme = await addLexeme("eō");
    const token = await addToken(await addWord("it", lexeme));
    await refresh();

    await dataSource.getRepository(Token).delete(token.id);

    await expect(refresh()).resolves.toBe(1);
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

  it("drops both columns on reversal, and fills them in for present rows", async () => {
    const lexeme = await addLexeme("video");
    const word = await addWord("videos", lexeme);
    await addToken(word);
    // The backfill must leave this one out too.
    const deleted = await addToken(word);
    await dataSource.getRepository(Token).softDelete(deleted.id);

    // Newest first: ingestion tables, meaning vectors, analytical copies, the columns.
    await dataSource.undoLastMigration();
    await dataSource.undoLastMigration();
    await dataSource.undoLastMigration();
    await dataSource.undoLastMigration();
    await expect(
      dataSource.query<{ column_name: string }[]>(
        `SELECT column_name FROM information_schema.columns WHERE table_name = 'lexemes' AND column_name IN ('first_letter', 'frequency')`,
      ),
    ).resolves.toStrictEqual([]);
    await dataSource.runMigrations();

    await expect(
      dataSource.getRepository(Lexeme).findOneByOrFail({ id: lexeme.id }),
    ).resolves.toMatchObject({ firstLetter: "v", frequency: 1 });
    await expect(refresh()).resolves.toBe(0);
  });
});
