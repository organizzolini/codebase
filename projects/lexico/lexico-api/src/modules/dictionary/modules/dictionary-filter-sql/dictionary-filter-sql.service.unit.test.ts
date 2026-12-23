import { createMock } from "@golevelup/ts-vitest";
import { getRepositoryToken } from "@nestjs/typeorm";
import { GraphQLError } from "graphql";
import { beforeAll, describe, expect, it } from "vitest";

import { ConditionOperator, FilteringInput } from "@codebase/interface";
import { Lexeme, type Repository } from "@codebase/lexico-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DICTIONARY_ATTRIBUTES } from "../catalog/catalog.constants";
import { CatalogService } from "../catalog/catalog.service";
import { MacronsService } from "../search/modules/macrons/macrons.service";
import { SearchMatchingService } from "../search/modules/search-matching/search-matching.service";

import { DictionaryFilterSqlService } from "./dictionary-filter-sql.service";

/** A filtering input as GraphQL builds it. */
function filtering(root: object): FilteringInput {
  return Object.assign(new FilteringInput(), { root });
}

/** The error a filter is refused with. */
function refusal(service: DictionaryFilterSqlService, root: object): unknown {
  try {
    service.compile(filtering(root));
  } catch (error) {
    return error instanceof GraphQLError
      ? [error.extensions["code"], error.message]
      : error;
  }

  return undefined;
}

const PROVIDERS = [
  CatalogService,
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

describe(DictionaryFilterSqlService, () => {
  let service: DictionaryFilterSqlService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      DictionaryFilterSqlService,
      { providers: PROVIDERS },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryFilterSqlService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(DictionaryFilterSqlService);
  });

  it("has an expression for every discrete attribute", () => {
    const values = DICTIONARY_ATTRIBUTES.filter(({ options }) => options).map(
      ({ slug }) => service.expressionOf(slug).value,
    );

    expect(values).not.toContain("");
  });

  it.each([
    ["shade", ConditionOperator.IS, "red", "NOT_FOUND"],
    ["gender", ConditionOperator.IS, "purple", "NOT_FOUND"],
    ["gender", ConditionOperator.CONTAINS, "neuter", "BAD_USER_INPUT"],
    ["lemma", ConditionOperator.MEANS, "love", "BAD_USER_INPUT"],
    ["lemma", ConditionOperator.BETWEEN, "a", "BAD_USER_INPUT"],
    ["etymology", ConditionOperator.IS, "a", "BAD_USER_INPUT"],
    ["lemma", ConditionOperator.IS, "a\0", "BAD_USER_INPUT"],
  ])("refuses %s %s %j as %s", (field, operator, value, code) => {
    expect(
      refusal(service, {
        condition: { field, operator, values: [value] },
      }),
    ).toStrictEqual([code, expect.any(String)]);
  });

  it("refuses a node that sets nothing", () => {
    expect(refusal(service, {})).toStrictEqual([
      "BAD_USER_INPUT",
      expect.any(String),
    ]);
  });

  it("refuses an attribute that has no expression", () => {
    expect(() => service.expressionOf("lemma")).toThrow("lemma");
  });

  it("binds each value a reader gives, never writing it", () => {
    const { parameters, sql } = service.compile(
      filtering({
        condition: {
          field: "forms",
          operator: ConditionOperator.STARTS_WITH,
          values: ["a'm%"],
        },
      }),
    );

    expect(parameters).toStrictEqual([[String.raw`a'm\%%`]]);
    expect(sql).not.toContain("a'm");
  });
});
