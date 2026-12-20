import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { NominalForm, Word, WordForm } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";
import { NominalFormType } from "../../../lexemes/modules/forms/form.entities";
import { FormsService } from "../../../lexemes/modules/forms/forms.service";
import { LexemeWordFormType } from "../word-queries/word-queries.entities";

import { LexemeWordFormsService } from "./lexeme-word-forms.service";

/** A `LexemeWordFormsService` over `repository` and a real forms service. */
function serviceOver(
  repository = createRepositoryMock<WordForm>(),
): LexemeWordFormsService {
  return new LexemeWordFormsService(repository, new FormsService());
}

describe(LexemeWordFormsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexemeWordFormsService, {
      mocks: [FormsService],
      providers: [
        {
          provide: getRepositoryToken(WordForm),
          useValue: createRepositoryMock<WordForm>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LexemeWordFormsService);
  });

  it("does not query for the word forms of no lexemes", async () => {
    expect.hasAssertions();

    const repository = createRepositoryMock<WordForm>();
    const createQueryBuilder = vi.spyOn(repository, "createQueryBuilder");

    await expect(
      serviceOver(repository).findWordFormsByLexemeIds([]),
    ).resolves.toStrictEqual([]);
    expect(createQueryBuilder).not.toHaveBeenCalled();
  });

  it("maps a word-form link to the type a lexeme exposes it as", () => {
    expect.hasAssertions();

    const mapped = serviceOver().toLexemeWordFormType(
      Object.assign(new WordForm(), {
        form: Object.assign(new NominalForm(), { id: "form-1" }),
        id: "word-form-1",
        word: Object.assign(new Word(), { data: "amo", id: "word-1" }),
      }),
    );

    expect(mapped).toBeInstanceOf(LexemeWordFormType);
    expect(mapped).toMatchObject({ id: "word-form-1", word: "amo" });
    expect(mapped.form).toBeInstanceOf(NominalFormType);
  });
});
