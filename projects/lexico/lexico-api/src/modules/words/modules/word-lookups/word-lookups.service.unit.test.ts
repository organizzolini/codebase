import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { In, Word } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";

import { WORD_RELATIONS } from "./word-lookups.constants";
import { WordLookupsService } from "./word-lookups.service";

describe(WordLookupsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(WordLookupsService, {
      providers: [
        { provide: getRepositoryToken(Word), useValue: createRepositoryMock() },
      ],
    });

    expect(instance).toBeInstanceOf(WordLookupsService);
  });

  it("reads a batch of words in the order asked, and nothing for an empty one", async () => {
    expect.hasAssertions();

    const amo = Object.assign(new Word(), { data: "amo", id: "word-1" });
    const amare = Object.assign(new Word(), { data: "amare", id: "word-2" });
    const wordRepository = createRepositoryMock<Word>();

    vi.spyOn(wordRepository, "find").mockResolvedValueOnce([amo, amare]);

    const service = new WordLookupsService(wordRepository);

    await expect(service.findByDataList([])).resolves.toStrictEqual([]);
    expect(wordRepository.find).not.toHaveBeenCalled();

    await expect(
      service.findByDataList(["amare", "amas", "amo", "amare"]),
    ).resolves.toStrictEqual([amare, amo]);
    expect(wordRepository.find).toHaveBeenLastCalledWith({
      relations: WORD_RELATIONS,
      where: { data: In(["amare", "amas", "amo", "amare"]) },
    });
  });
});
