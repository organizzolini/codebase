import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { In, Word, WordForm, WordLexeme } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";

import { WORD_RELATIONS } from "./word-lookups.constants";
import { WordLookupsService } from "./word-lookups.service";

describe(WordLookupsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordLookupsService, {
      providers: [Word, WordForm, WordLexeme].map((entity) => ({
        provide: getRepositoryToken(entity),
        useValue: createRepositoryMock(),
      })),
    });

    expect(instance).toBeInstanceOf(WordLookupsService);
  });

  it("queries words by spelling, batch, and id while skipping empty batches", async () => {
    expect.hasAssertions();

    const amo = Object.assign(new Word(), {
      data: "amo",
      id: "word-1",
      wordForms: [new WordForm()],
      wordLexemes: [new WordLexeme()],
    });
    const amare = Object.assign(new Word(), { data: "amare", id: "word-2" });
    const wordRepo = createRepositoryMock<Word>();
    const formRepo = createRepositoryMock<WordForm>();
    const lexemeRepo = createRepositoryMock<WordLexeme>();

    vi.spyOn(wordRepo, "findOne")
      .mockResolvedValueOnce(amo)
      .mockResolvedValueOnce(amo)
      .mockResolvedValueOnce(null);
    vi.spyOn(wordRepo, "find")
      .mockResolvedValueOnce([amo, amare])
      .mockResolvedValueOnce([amo]);
    vi.spyOn(formRepo, "find").mockResolvedValue([new WordForm()]);
    vi.spyOn(lexemeRepo, "find").mockResolvedValue([new WordLexeme()]);

    const service = new WordLookupsService(wordRepo, formRepo, lexemeRepo);

    await expect(service.findByDataList([])).resolves.toStrictEqual([]);
    await expect(service.findByIds([])).resolves.toStrictEqual([]);
    expect(wordRepo.find).not.toHaveBeenCalled();

    await expect(
      service.findByDataList(["amare", "amas", "amo", "amare"]),
    ).resolves.toStrictEqual([amare, amo]);
    await expect(service.findByIds(["word-1"])).resolves.toStrictEqual([amo]);
    expect(wordRepo.find).toHaveBeenLastCalledWith({
      relations: WORD_RELATIONS,
      where: { id: In(["word-1"]) },
    });

    await expect(service.findFormsByData("amo")).resolves.toStrictEqual(
      amo.wordForms,
    );
    await expect(service.findLexemeLinksByData("amo")).resolves.toStrictEqual(
      amo.wordLexemes,
    );
    await expect(service.findFormsByData("missing")).resolves.toStrictEqual([]);
    await expect(service.findFormRowsByWordId("word-1")).resolves.toHaveLength(
      1,
    );
    await expect(
      service.findLexemeRowsByWordId("word-1"),
    ).resolves.toHaveLength(1);
  });
});
