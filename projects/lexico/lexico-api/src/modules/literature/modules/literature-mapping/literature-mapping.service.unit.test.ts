import { beforeAll, describe, expect, it } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { Author, Line, Text, Token, Word } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createWordsMapper } from "../../../../../testing/mappers";
import { WordType } from "../../../words/modules/word-queries/word-queries.entities";
import { WordsService } from "../../../words/words.service";
import { AuthorType } from "../authors/modules/author-queries/author-queries.entities";
import { LineType } from "../lines/modules/line-queries/line-queries.entities";
import { TextType } from "../texts/modules/text-queries/text-queries.entities";
import { TokenType } from "../tokens/modules/token-queries/token-queries.entities";

import { LiteratureMappingService } from "./literature-mapping.service";

/** Builds an author with ingestion metadata the API must not expose. */
function createAuthor(): Author {
  return Object.assign(new Author(), {
    id: "author-1",
    metadata: { era: "augustan" },
    name: "Vergil",
    slug: "vergil",
  });
}

/** Builds a book of a work, loaded with its author and parent work. */
function createBook(): Text {
  const author = createAuthor();
  const work = Object.assign(new Text(), {
    author,
    id: "text-1",
    metadata: { books: 12 },
    parentText: null,
    slug: "vergil/aeneid",
    title: "Aeneid",
  });
  return Object.assign(new Text(), {
    author,
    id: "text-2",
    parentText: work,
    slug: "vergil/aeneid/1",
    title: "Book I",
    type: "book",
  });
}

describe(LiteratureMappingService, () => {
  let service: LiteratureMappingService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      LiteratureMappingService,
      {
        mocks: [WordsService],
        providers: [
          GraphqlServerService,
          { provide: WordsService, useValue: createWordsMapper() },
        ],
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LiteratureMappingService, {
      mocks: [WordsService],
      providers: [
        GraphqlServerService,
        { provide: WordsService, useValue: createWordsMapper() },
      ],
    });

    expect(instance).toBeInstanceOf(LiteratureMappingService);
  });

  describe("toAuthorType", () => {
    it("maps an author, leaving out its metadata and the texts its resolver loads", () => {
      expect.hasAssertions();

      const author = createAuthor();
      author.texts = [createBook()];
      const mapped = service.toAuthorType(author);

      expect(mapped).toBeInstanceOf(AuthorType);
      expect(mapped).toMatchObject({ name: "Vergil", slug: "vergil" });
      expect(mapped).not.toHaveProperty("metadata");
      expect(mapped).not.toHaveProperty("texts");
    });
  });

  describe("toTextType", () => {
    it("maps a text's author and parent text, leaving out its metadata", () => {
      expect.hasAssertions();

      const mapped = service.toTextType(createBook());

      expect(mapped).toBeInstanceOf(TextType);
      expect(mapped.author).toBeInstanceOf(AuthorType);
      expect(mapped.parentText).toBeInstanceOf(TextType);
      expect(mapped.parentText).toMatchObject({
        parentText: null,
        title: "Aeneid",
      });
      expect(mapped).not.toHaveProperty("metadata");
      expect(mapped.parentText).not.toHaveProperty("metadata");
      expect(mapped).not.toHaveProperty("lines");
    });
  });

  describe("toLineType", () => {
    it("maps a line with its author and text, leaving its tokens to its resolver", () => {
      expect.hasAssertions();

      const book = createBook();
      const line = Object.assign(new Line(), {
        author: book.author,
        data: "arma",
        id: "line-1",
        index: 0,
        label: "1",
        text: book,
        tokens: [Object.assign(new Token(), { data: "arma", id: "token-1" })],
      });
      const mapped = service.toLineType(line);

      expect(mapped).toBeInstanceOf(LineType);
      expect(mapped).toMatchObject({ data: "arma", index: 0, label: "1" });
      expect(mapped.author).toBeInstanceOf(AuthorType);
      expect(mapped.text).toBeInstanceOf(TextType);
      expect(mapped).not.toHaveProperty("tokens");
    });
  });

  describe("toTokenType", () => {
    it("maps a token's word, and keeps a token with no word null", () => {
      expect.hasAssertions();

      const token = Object.assign(new Token(), {
        data: "arma",
        id: "token-1",
        index: 0,
        isPunctuation: false,
        word: Object.assign(new Word(), { data: "arma", id: "word-1" }),
      });
      const punctuation = Object.assign(new Token(), {
        data: ",",
        id: "token-2",
        isPunctuation: true,
        word: null,
      });

      expect(service.toTokenType(token)).toBeInstanceOf(TokenType);
      expect(service.toTokenType(token).word).toBeInstanceOf(WordType);
      expect(service.toTokenType(punctuation).word).toBeNull();
      expect(service.toTokenType(punctuation).line).toBeUndefined();
    });
  });
});
