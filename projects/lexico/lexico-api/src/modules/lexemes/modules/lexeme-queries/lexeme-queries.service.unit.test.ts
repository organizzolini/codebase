import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { In, Lexeme } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createRepositoryMock } from "../../../../../testing/mocks";

import { LexemeQueriesService } from "./lexeme-queries.service";

describe(LexemeQueriesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LexemeQueriesService, {
      providers: [
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createRepositoryMock<Lexeme>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(LexemeQueriesService);
  });

  it("finds a lexeme by id and skips empty id batches", async () => {
    expect.hasAssertions();

    const lexeme = Object.assign(new Lexeme(), { id: "lex-1", lemma: "rosa" });
    const repository = createRepositoryMock<Lexeme>();
    vi.spyOn(repository, "findOne").mockResolvedValue(lexeme);
    vi.spyOn(repository, "find").mockResolvedValue([lexeme]);

    const service = new LexemeQueriesService(repository);

    await expect(service.findById("lex-1")).resolves.toBe(lexeme);
    await expect(service.findByIds([])).resolves.toStrictEqual([]);
    expect(repository.find).not.toHaveBeenCalled();

    await expect(service.findByIds(["lex-1"])).resolves.toStrictEqual([lexeme]);
    expect(repository.find).toHaveBeenCalledWith({
      relations: {
        forms: true,
        inflection: true,
        principalParts: true,
        pronunciations: true,
        translations: true,
      },
      where: { id: In(["lex-1"]) },
    });
  });
});
