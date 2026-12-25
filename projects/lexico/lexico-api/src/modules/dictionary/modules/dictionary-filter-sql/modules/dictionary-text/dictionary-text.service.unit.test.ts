import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { ConditionOperator } from "@codebase/interface";
import { Lexeme, type Repository } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MacronsService } from "../../../macrons/macrons.service";
import { SearchMatchingService } from "../../../search-matching/search-matching.service";

import { DictionaryTextService } from "./dictionary-text.service";

import type { TextSearch } from "./dictionary-text.types";

/** A search of the forms. */
function search(operator: ConditionOperator, value: string): TextSearch {
  return { isScored: false, operator, sources: ["forms"], values: [value] };
}

/** The service over a repository whose statements `query` answers. */
async function serviceWith(
  query: (sql: string, values?: unknown[]) => Promise<unknown[]>,
): Promise<DictionaryTextService> {
  const { instance } = await buildTestingModule(DictionaryTextService, {
    providers: [
      MacronsService,
      SearchMatchingService,
      {
        provide: getRepositoryToken(Lexeme),
        useValue: createMock<Repository<Lexeme>>({
          manager: {
            dataSource: { getMetadata: () => ({ tablePath: "table" }) },
            transaction: async (run: (manager: object) => Promise<unknown>) =>
              run({ query }),
          },
        }),
      },
    ],
  });

  return instance;
}

describe(DictionaryTextService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryTextService, {
      providers: [
        MacronsService,
        SearchMatchingService,
        {
          provide: getRepositoryToken(Lexeme),
          useValue: createMock<Repository<Lexeme>>(),
        },
      ],
    });

    expect(instance).toBeInstanceOf(DictionaryTextService);
  });

  it("searches each value once, macrons aside and blanks dropped", async () => {
    const service = await serviceWith(vi.fn());

    expect(service.queriesOf(["Amo", "amo ", " ", "am\u014D"])).toStrictEqual([
      "amo",
      "am\u014D",
    ]);
    expect(() => service.queriesOf(["a\0"])).toThrow("null character");
  });

  it("gives each search its matches, asking equal ones once", async () => {
    const found = {
      condition: 0,
      ids: "first",
      latin_scores: null,
      scores: null,
    };
    const query = vi
      .fn<(sql: string, values?: unknown[]) => Promise<unknown[]>>()
      .mockResolvedValue([found]);
    const service = await serviceWith(query);
    const stem = search(ConditionOperator.STARTS_WITH, "am");

    await expect(
      service.matchesOf([
        stem,
        search(ConditionOperator.SIMILAR_TO, "a".repeat(256)),
        { ...stem },
        search(ConditionOperator.IS, "amo"),
      ]),
    ).resolves.toStrictEqual([found, undefined, found, undefined]);
    expect(query).toHaveBeenCalledTimes(2);
  });

  it("asks Postgres nothing without a search", async () => {
    const query =
      vi.fn<(sql: string, values?: unknown[]) => Promise<unknown[]>>();
    const service = await serviceWith(query);

    await expect(service.matchesOf([])).resolves.toStrictEqual([]);
    expect(query).not.toHaveBeenCalled();
  });
});
