import { afterAll, beforeAll, describe, expect, it } from "vitest";
import "reflect-metadata";

import { createDataSource } from "@codebase/persistence";
import { startPostgresContainer } from "@codebase/persistence/testing";

import { undoMigrations } from "../../../../../testing/undo-migrations";
import {
  DATABASE_ENTITIES,
  LEXICO_DATABASE_MIGRATIONS,
} from "../../../database/data-source.constants";
import { Author } from "../../../literature/modules/author/author.entities";
import { Line } from "../../../literature/modules/line/line.entities";
import { Text } from "../../../literature/modules/text/text.entities";
import { Token } from "../../../literature/modules/token/token.entities";
import { WordLexeme } from "../word/word-lexeme.entities";
import { Word } from "../word/word.entities";

import { Lexeme } from "./lexeme.entities";

import type { StartedPostgresContainer } from "@codebase/persistence/testing";
import type { DataSource } from "typeorm";

/** Starting Postgres and running every migration takes longer than a test. */
const CONTAINER_TIMEOUT_MILLISECONDS = 120_000;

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

describe("lexeme first letter, sort key and frequency columns", () => {
  beforeAll(async (): Promise<void> => {
    container = await startPostgresContainer({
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
    await container.stop();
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

  it.each([
    ["Amō", "amo"],
    ["-que", "que"],
    ["Œdipus", "oedipus"],
  ])("sorts %s as %s", async (lemma, alphabetical) => {
    const lexeme = await addLexeme(`${lemma}rum`);

    await expect(
      dataSource.getRepository(Lexeme).findOneByOrFail({ id: lexeme.id }),
    ).resolves.toMatchObject({ alphabetical: `${alphabetical}rum` });
  });

  it("drops both columns on reversal, and fills them in for present rows", async () => {
    const lexeme = await addLexeme("video");
    const word = await addWord("videos", lexeme);
    await addToken(word);
    // The backfill must leave this one out too.
    const deleted = await addToken(word);
    await dataSource.getRepository(Token).softDelete(deleted.id);

    // Newest first: unique constraints, dropped indexes, library copies, sort key, ingestion tables, meaning vectors, analytical copies, the columns.
    await undoMigrations(container, dataSource, 8);
    await expect(
      dataSource.query<{ column_name: string }[]>(
        `SELECT column_name FROM information_schema.columns WHERE table_name = 'lexemes' AND column_name IN ('first_letter', 'frequency')`,
      ),
    ).resolves.toStrictEqual([]);
    await dataSource.runMigrations();

    await expect(
      dataSource.getRepository(Lexeme).findOneByOrFail({ id: lexeme.id }),
    ).resolves.toMatchObject({ firstLetter: "v", frequency: 1 });
  });
});
