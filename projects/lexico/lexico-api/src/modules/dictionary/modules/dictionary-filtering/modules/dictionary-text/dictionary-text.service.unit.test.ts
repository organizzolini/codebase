import { createMock } from "@golevelup/ts-vitest";
/* cspell:words puellamque */
import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import { describe, expect, it, vi } from "vitest";

import { ConditionOperator, FilteringInput } from "@codebase/interface";
import { Lexeme, type Repository } from "@codebase/lexico-db";
import { QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../../../attributes/attributes.service";
import { MacronsService } from "../../../macrons/macrons.service";
import { SearchMatchingService } from "../../../search-matching/search-matching.service";

import { DictionaryTextService } from "./dictionary-text.service";
import { DictionaryTiersService } from "./modules/dictionary-tiers/dictionary-tiers.service";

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
      AttributesService,
      { provide: ConfigService, useValue: new ConfigService({}) },
      DictionaryTiersService,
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
        AttributesService,
        { provide: ConfigService, useValue: new ConfigService({}) },
        DictionaryTiersService,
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

  it("gives each search its relation, asking equal ones once", async () => {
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
    const binder = new QuerySqlBinder();

    const [first, tooLong, again, missed] = await service.relationsOf(
      [
        stem,
        search(ConditionOperator.SIMILAR_TO, "a".repeat(256)),
        { ...stem },
        search(ConditionOperator.IS, "amo"),
      ],
      binder,
    );

    expect([again, missed]).toStrictEqual([first, tooLong]);
    expect(tooLong).not.toBe(first);
    expect(query).toHaveBeenCalledTimes(2);
    // One list, not three, for matches without scores.
    expect(binder.parameters).toStrictEqual(["first"]);
  });

  it("asks Postgres nothing without a search", async () => {
    const query =
      vi.fn<(sql: string, values?: unknown[]) => Promise<unknown[]>>();
    const service = await serviceWith(query);

    await expect(
      service.relationsOf([], new QuerySqlBinder()),
    ).resolves.toStrictEqual([]);
    expect(query).not.toHaveBeenCalled();
  });

  it("gives each split host its enclitic", async () => {
    const query = vi
      .fn<(sql: string, values?: unknown[]) => Promise<unknown[]>>()
      .mockResolvedValue([{ enclitic: "que", lexeme_id: "first" }]);
    const service = await serviceWith(query);
    const filtering = (value: string): FilteringInput =>
      Object.assign(new FilteringInput(), {
        root: {
          condition: {
            field: "lemma",
            operator: ConditionOperator.MATCHES,
            values: [value],
          },
        },
      });

    await expect(
      service.hostsOf(filtering("puellamque"), ["first"]),
    ).resolves.toStrictEqual(new Map([["first", "que"]]));
    await expect(
      service.hostsOf(filtering("amo"), ["first"]),
    ).resolves.toStrictEqual(new Map());
    await expect(service.hostsOf(undefined, ["first"])).resolves.toStrictEqual(
      new Map(),
    );
    // The time limit and one select.
    expect(query).toHaveBeenCalledTimes(2);
  });

  it("leaves any other database error as it is", async () => {
    const service = await serviceWith(
      vi.fn().mockRejectedValue(new Error("division by zero")),
    );

    await expect(
      service.relationsOf(
        [search(ConditionOperator.IS, "amo")],
        new QuerySqlBinder(),
      ),
    ).rejects.toThrow("division by zero");
  });
});
