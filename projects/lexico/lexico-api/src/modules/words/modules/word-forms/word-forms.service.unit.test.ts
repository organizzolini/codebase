import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { GraphqlServerService } from "@codebase/interface";
import { In, NominalForm, Word, WordForm } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";
import { NominalFormType } from "../../../lexemes/modules/forms/form.entities";
import { FormsService } from "../../../lexemes/modules/forms/forms.service";
import { WORD_RELATIONS } from "../../words.constants";

import { LexemeWordFormType } from "./lexeme-word-form.entities";
import { WordFormType } from "./word-form.entities";
import { WordFormsService } from "./word-forms.service";

/** A `WordFormsService` over `repository` and a real forms service. */
function serviceOver(
  repository = createRepositoryMock<WordForm>(),
): WordFormsService {
  return new WordFormsService(
    repository,
    new FormsService(),
    new GraphqlServerService(),
  );
}

describe(WordFormsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordFormsService, {
      mocks: [FormsService],
      providers: [
        GraphqlServerService,
        {
          provide: getRepositoryToken(WordForm),
          useValue: createRepositoryMock<WordForm>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(WordFormsService);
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

  it("finds word-form links by id, each with its word joined", async () => {
    expect.hasAssertions();

    const rows = [Object.assign(new WordForm(), { id: "word-form-1" })];
    const repository = createRepositoryMock<WordForm>();
    vi.spyOn(repository, "find").mockResolvedValue(rows);

    await expect(
      serviceOver(repository).findWordFormsByIds(["word-form-1"]),
    ).resolves.toStrictEqual(rows);
    expect(repository.find).toHaveBeenCalledWith({
      relations: { word: WORD_RELATIONS },
      where: { id: In(["word-form-1"]) },
    });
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

  it("maps the form side of a word-form link, not the word side", () => {
    expect.hasAssertions();

    const mapped = serviceOver().toWordFormType(
      Object.assign(new WordForm(), {
        form: Object.assign(new NominalForm(), { id: "form-2" }),
        id: "word-form-2",
        word: Object.assign(new Word(), { data: "amo", id: "word-2" }),
      }),
    );

    expect(mapped).toBeInstanceOf(WordFormType);
    expect(mapped.form).toBeInstanceOf(NominalFormType);
    expect(mapped).not.toHaveProperty("word");
  });
});
