import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../attributes/attributes.service";
import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";

import { DictionaryRequestsService } from "./dictionary-requests.service";

import type { QuerySqlBinder } from "@codebase/persistence";

const PROVIDERS = [
  AttributesService,
  { provide: ConfigService, useValue: new ConfigService({}) },
  {
    provide: DictionaryFilterSqlService,
    useValue: createMock<DictionaryFilterSqlService>({
      expressionOf: (slug: string) => ({ joins: ["joined"], value: slug }),
      prepare: async (_: unknown, binder: QuerySqlBinder) => {
        binder.bind("first", "text");

        return await Promise.resolve({
          filter: undefined,
          latinScore: "latin",
          map: {
            items: { from: "items", id: "lexemes.id" },
            read: () => undefined,
            ties: ["lexemes.id"] as const,
          },
          score: "scored",
        });
      },
    }),
  },
];

describe(DictionaryRequestsService, () => {
  let service: DictionaryRequestsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      DictionaryRequestsService,
      { providers: PROVIDERS },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryRequestsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(DictionaryRequestsService);
  });

  it("reads a path's options as their stored values", () => {
    expect(
      service.read({
        grouping: {
          filters: ["gender/neuter"],
          levels: ["part-of-speech", "gender"],
        },
        pagination: { page: 2, size: 5 },
        path: ["part-of-speech/proper-noun", "gender/other"],
      }),
    ).toStrictEqual({
      chosen: [{ attribute: "gender", value: "neuter" }],
      levels: ["part-of-speech", "gender"],
      pagination: { page: 2, size: 5 },
      path: [
        { attribute: "part-of-speech", value: "properNoun" },
        { attribute: "gender", value: "" },
      ],
      sorts: [],
    });
  });

  it("reads a root as the attributes it groups by", () => {
    expect(
      service.read({
        grouping: {
          filters: ["preposition-case/ablative"],
          levels: ["usage", "gender"],
        },
        pagination: { page: 1, size: 5 },
        path: ["adverb-type/other"],
      }).levels,
    ).toStrictEqual(["adverb-type", "preposition-case", "gender"]);
  });

  it.each(["lemma", "frequency", "relevance", "count"])(
    "takes a sort by %s",
    (field) => {
      const levels = [{ field, order: "ascending" as const }];

      expect(
        service.read({
          pagination: { page: 1, size: 5 },
          sorting: { levels },
        }).sorts,
      ).toStrictEqual(levels);
    },
  );

  it("selects the lemmas under a path, each join once, binding after the filter's values", async () => {
    const { binder, sql } = await service.matched(
      undefined,
      [
        { attribute: "gender", value: "neuter" },
        { attribute: "declension", value: "" },
      ],
      { columns: "lexemes.id", joins: ["joined"] },
    );

    expect(binder.parameters).toStrictEqual(["first", "neuter", ""]);
    expect(sql).toBe(
      "with filtered as (select lexemes.id as lexeme_id, scored as score, latin as latin_score from items where true), matched as (select lexemes.id from filtered inner join lexemes as lexemes on lexemes.id = filtered.lexeme_id joined where gender = $2::text and declension = $3::text)",
    );
  });
});
