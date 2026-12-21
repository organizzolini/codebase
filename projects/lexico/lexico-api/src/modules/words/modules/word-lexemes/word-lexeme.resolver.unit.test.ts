/* cspell:words amo */

import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { Word } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createWordsMapper } from "../../../../../testing/mappers";
import { WordsService } from "../../words.service";
import { WordType } from "../word-queries/word-queries.entities";

import { WordLexemeType } from "./word-lexeme.entities";
import { WordLexemeResolver } from "./word-lexeme.resolver";
import { WordLinkLoader } from "./word-link.loader";

import type { WordFormsService } from "../word-forms/word-forms.service";
import type { WordLexemesService } from "../word-lexemes/word-lexemes.service";

describe(WordLexemeResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordLexemeResolver, {
      mocks: [WordsService, WordLinkLoader],
    });

    expect(instance).toBeInstanceOf(WordLexemeResolver);
  });

  it("resolves a word-lexeme link's word through the loader", async () => {
    expect.hasAssertions();

    const word = Object.assign(new Word(), { data: "amo", id: "word-1" });
    const loader = new WordLinkLoader(
      createMock<WordFormsService>(),
      createMock<WordLexemesService>(),
    );
    vi.spyOn(loader.byWordLexemeId, "load").mockResolvedValue(word);
    const wordLexemeResolver = new WordLexemeResolver(
      loader,
      createWordsMapper(),
    );

    const resolved = await wordLexemeResolver.word(
      Object.assign(new WordLexemeType(), { id: "word-lexeme-1" }),
    );

    expect(resolved).toBeInstanceOf(WordType);
    expect(resolved).toMatchObject({ data: "amo", id: "word-1" });
    expect(loader.byWordLexemeId.load).toHaveBeenCalledWith("word-lexeme-1");
  });
});
