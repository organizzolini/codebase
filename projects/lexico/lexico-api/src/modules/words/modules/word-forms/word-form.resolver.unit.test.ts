/* cspell:words amo */

import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { Word } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createWordsMapper } from "../../../../../testing/mappers";
import { WordsService } from "../../words.service";
import { WordLinkLoader } from "../word-lexemes/word-link.loader";
import { WordType } from "../word-queries/word-queries.entities";

import { WordFormType } from "./word-form.entities";
import { WordFormResolver } from "./word-form.resolver";

import type { WordLexemesService } from "../word-lexemes/word-lexemes.service";
import type { WordFormsService } from "./word-forms.service";

describe(WordFormResolver, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordFormResolver, {
      mocks: [WordsService, WordLinkLoader],
    });

    expect(instance).toBeInstanceOf(WordFormResolver);
  });

  it("resolves a word-form link's word through the loader", async () => {
    expect.hasAssertions();

    const word = Object.assign(new Word(), { data: "amo", id: "word-1" });
    const loader = new WordLinkLoader(
      createMock<WordFormsService>(),
      createMock<WordLexemesService>(),
    );
    vi.spyOn(loader.byWordFormId, "load").mockResolvedValue(word);
    const wordFormResolver = new WordFormResolver(loader, createWordsMapper());

    const resolved = await wordFormResolver.word(
      Object.assign(new WordFormType(), { id: "word-form-1" }),
    );

    expect(resolved).toBeInstanceOf(WordType);
    expect(resolved).toMatchObject({ data: "amo", id: "word-1" });
    expect(loader.byWordFormId.load).toHaveBeenCalledWith("word-form-1");
  });
});
