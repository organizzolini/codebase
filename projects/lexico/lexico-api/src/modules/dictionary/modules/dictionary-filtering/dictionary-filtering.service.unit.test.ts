import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { getRepositoryToken } from "@nestjs/typeorm";
import { GraphQLError } from "graphql";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { ConditionOperator, FilteringInput } from "@codebase/interface";
import { Lexeme, type Repository } from "@codebase/lexico-db";
import { compileFilter, QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../attributes/attributes.service";
import { MacronsService } from "../macrons/macrons.service";
import { MeaningService } from "../meaning/meaning.service";
import { SearchMatchingService } from "../search-matching/search-matching.service";

import { DictionaryFilteringService } from "./dictionary-filtering.service";
import { DictionaryMapService } from "./modules/dictionary-map/dictionary-map.service";
import { DictionaryTextService } from "./modules/dictionary-text/dictionary-text.service";

/** A filter prepared on a new binder, as a statement would read it. */
async function compiled(
  service: DictionaryFilteringService,
  root: object,
): Promise<{ parameters: readonly unknown[]; sql: string }> {
  const binder = new QuerySqlBinder();
  const { filter, map } = await service.prepare(filtering(root), binder);
  const condition = await compileFilter(filter, map, binder);

  return {
    parameters: binder.parameters,
    sql: [...binder.expressions, map.items.from, condition].join(" "),
  };
}

/** A filtering input as GraphQL builds it. */
function filtering(root: object): FilteringInput {
  return Object.assign(new FilteringInput(), { root });
}

/** The error a filter is refused with. */
async function refusal(
  service: DictionaryFilteringService,
  root: object,
): Promise<unknown> {
  try {
    await compiled(service, root);
  } catch (error) {
    return error instanceof GraphQLError
      ? [error.extensions["code"], error.message]
      : error;
  }

  return undefined;
}

/** The service over a repository whose statements `query` answers. */
async function serviceWith(
  query: (sql: string, values?: unknown[]) => Promise<unknown[]>,
): Promise<DictionaryFilteringService> {
  const { instance } = await buildTestingModule(DictionaryFilteringService, {
    providers: [
      ...PROVIDERS.slice(0, -1),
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

const PROVIDERS = [
  AttributesService,
  DictionaryMapService,
  DictionaryTextService,
  { provide: ConfigService, useValue: new ConfigService({}) },
  {
    provide: MeaningService,
    useValue: createMock<MeaningService>({
      relationsOf: vi.fn<MeaningService["relationsOf"]>().mockResolvedValue([]),
    }),
  },
  MacronsService,
  {
    provide: SearchMatchingService,
    useValue: createMock<SearchMatchingService>(),
  },
  {
    provide: getRepositoryToken(Lexeme),
    useValue: createMock<Repository<Lexeme>>(),
  },
];

describe(DictionaryFilteringService, () => {
  let service: DictionaryFilteringService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      DictionaryFilteringService,
      {
        providers: PROVIDERS,
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryFilteringService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(DictionaryFilteringService);
  });

  it.each([
    ["shade", ConditionOperator.IS, "red", "NOT_FOUND"],
    ["word", ConditionOperator.IS, "noun", "BAD_USER_INPUT"],
    ["feminine", ConditionOperator.IS, "a", "BAD_USER_INPUT"],
    ["gender", ConditionOperator.IS, "purple", "NOT_FOUND"],
    ["gender", ConditionOperator.IS, "none", "NOT_FOUND"],
    ["declension", ConditionOperator.IS, "first", "NOT_FOUND"],
    ["gender", ConditionOperator.ANY, "other", "BAD_USER_INPUT"],
    ["gender", ConditionOperator.IS, "noun", "BAD_USER_INPUT"],
    ["gender", ConditionOperator.ANY, "lemma", "BAD_USER_INPUT"],
    ["gender", ConditionOperator.ANY, "purple", "NOT_FOUND"],
    ["lemma", ConditionOperator.ANY, "a", "BAD_USER_INPUT"],
    ["gender", ConditionOperator.CONTAINS, "neuter", "BAD_USER_INPUT"],
    ["lemma", ConditionOperator.MEANS, "love", "BAD_USER_INPUT"],
    ["lemma", ConditionOperator.BETWEEN, "a", "BAD_USER_INPUT"],
    ["etymology", ConditionOperator.IS, "a", "BAD_USER_INPUT"],
    ["lemma", ConditionOperator.IS, "a\0", "BAD_USER_INPUT"],
  ])("refuses %s %s %j as %s", async (field, operator, value, code) => {
    await expect(
      refusal(service, {
        condition: { field, operator, values: [value] },
      }),
    ).resolves.toStrictEqual([code, expect.any(String)]);
  });

  it.each([
    [ConditionOperator.IS, "noun"],
    [ConditionOperator.ANY, "other"],
  ])("says %s %s is not a value of the attribute", async (operator, value) => {
    await expect(
      refusal(service, {
        condition: { field: "gender", operator, values: [value] },
      }),
    ).resolves.toStrictEqual([
      "BAD_USER_INPUT",
      `${value} is not a value of gender.`,
    ]);
  });

  it("refuses a node that sets nothing", async () => {
    await expect(refusal(service, {})).resolves.toStrictEqual([
      "BAD_USER_INPUT",
      expect.any(String),
    ]);
  });

  it("binds one list, not three, for a text condition without scores", async () => {
    const query = vi
      .fn<(sql: string, values?: unknown[]) => Promise<unknown[]>>()
      .mockResolvedValue([
        { condition: 0, ids: "first,second", latin_scores: null, scores: null },
      ]);
    const instance = await serviceWith(query);

    const { parameters } = await compiled(instance, {
      condition: {
        field: "forms",
        operator: ConditionOperator.CONTAINS,
        values: ["am"],
      },
    });

    expect(parameters).toStrictEqual(["first,second"]);
  });

  it("binds each value a reader gives, never writing it", async () => {
    const query = vi
      .fn<(sql: string, values?: unknown[]) => Promise<unknown[]>>()
      .mockResolvedValue([]);
    const instance = await serviceWith(query);

    const { parameters, sql } = await compiled(instance, {
      condition: {
        field: "forms",
        operator: ConditionOperator.STARTS_WITH,
        values: ["a'm%"],
      },
    });
    const [, [statement, values] = ["", []]] = query.mock.calls;

    expect(values).toStrictEqual([[String.raw`a'm\%%`]]);
    expect(statement).not.toContain("a'm");
    expect(parameters).toStrictEqual([]);
    expect(sql).not.toContain("a'm");
  });

  it.each([
    [
      "a value given many times",
      {
        condition: {
          field: "lemma",
          operator: ConditionOperator.IS,
          values: [
            ...Array.from({ length: 31 }, () => "amo"),
            "AMO ",
            "am\u014D",
          ],
        },
      },
    ],
    [
      "a condition given many times",
      {
        and: Array.from({ length: 31 }, () => ({
          condition: {
            field: "lemma",
            operator: ConditionOperator.IS,
            values: ["amo"],
          },
        })),
      },
    ],
  ])("runs one select, under a time limit, for %s", async (_, root) => {
    const query = vi
      .fn<(sql: string, values?: unknown[]) => Promise<unknown[]>>()
      .mockResolvedValue([]);
    const instance = await serviceWith(query);

    await compiled(instance, root);

    expect(query.mock.calls).toStrictEqual([
      ["SET LOCAL statement_timeout = '5s'"],
      [expect.not.stringContaining("union all"), [["amo"]]],
    ]);
  });

  it("checks a text filter without asking Postgres", async () => {
    const query =
      vi.fn<(sql: string, values?: unknown[]) => Promise<unknown[]>>();
    const instance = await serviceWith(query);
    const condition = (field: string): object => ({
      condition: { field, operator: ConditionOperator.IS, values: ["amo"] },
    });

    instance.check(filtering(condition("lemma")));
    instance.check(undefined);

    expect(() => {
      instance.check(filtering(condition("shade")));
    }).toThrow("shade");
    expect(query).not.toHaveBeenCalled();
  });

  it("joins what a path or level reads beside the filter", async () => {
    const { map } = await service.prepare(undefined, new QuerySqlBinder(), [
      "gender",
    ]);

    expect(map.items.from).toContain("left join inflections");
  });

  it("asks Postgres nothing for a filter without text", async () => {
    const { parameters } = await compiled(service, {
      condition: {
        field: "gender",
        operator: ConditionOperator.IS,
        values: ["neuter", "other"],
      },
    });

    expect(parameters).toStrictEqual([]);
  });
});
