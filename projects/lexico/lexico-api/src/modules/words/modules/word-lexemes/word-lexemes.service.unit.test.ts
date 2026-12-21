import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { In, Lexeme, Word, WordLexeme } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createLexemesMapper } from "../../../../../testing/mappers";
import { createRepositoryMock } from "../../../../../testing/mocks";
import { LexemesService } from "../../../lexemes/lexemes.service";
import { LexemeType } from "../../../lexemes/modules/lexeme-queries/lexeme-queries.entities";
import { WORD_RELATIONS } from "../word-lookups/word-lookups.constants";

import { WordLexemeType } from "./word-lexeme.entities";
import { WordLexemesService } from "./word-lexemes.service";

/** A `WordLexemesService` over `repository` and a real lexemes mapper. */
function serviceOver(
  repository = createRepositoryMock<WordLexeme>(),
): WordLexemesService {
  return new WordLexemesService(
    repository,
    createLexemesMapper(),
    new GraphqlServerService(),
  );
}

describe(WordLexemesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordLexemesService, {
      mocks: [LexemesService],
      providers: [
        GraphqlServerService,
        {
          provide: getRepositoryToken(WordLexeme),
          useValue: createRepositoryMock<WordLexeme>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(WordLexemesService);
  });

  it("finds word-lexeme links by id, each with its word joined", async () => {
    expect.hasAssertions();

    const rows = [Object.assign(new WordLexeme(), { id: "word-lexeme-1" })];
    const repository = createRepositoryMock<WordLexeme>();
    vi.spyOn(repository, "find").mockResolvedValue(rows);

    await expect(
      serviceOver(repository).findWordLexemesByIds(["word-lexeme-1"]),
    ).resolves.toStrictEqual(rows);
    expect(repository.find).toHaveBeenCalledWith({
      relations: { word: WORD_RELATIONS },
      where: { id: In(["word-lexeme-1"]) },
    });
  });

  it("maps the lexeme side of a word-lexeme link, not the word side", () => {
    expect.hasAssertions();

    const mapped = serviceOver().toWordLexemeType(
      Object.assign(new WordLexeme(), {
        id: "word-lexeme-2",
        lexeme: Object.assign(new Lexeme(), { id: "lexeme-2" }),
        word: Object.assign(new Word(), { data: "amo", id: "word-2" }),
      }),
    );

    expect(mapped).toBeInstanceOf(WordLexemeType);
    expect(mapped.lexeme).toBeInstanceOf(LexemeType);
    expect(mapped).not.toHaveProperty("word");
  });
});
