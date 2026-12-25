import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CatalogService } from "../catalog/catalog.service";
import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";

import { DictionaryRequestsService } from "./dictionary-requests.service";

const PROVIDERS = [
  CatalogService,
  { provide: ConfigService, useValue: new ConfigService({}) },
  {
    provide: DictionaryFilterSqlService,
    useValue: createMock<DictionaryFilterSqlService>({
      compile: vi
        .fn<DictionaryFilterSqlService["compile"]>()
        .mockResolvedValue({ parameters: ["first"], sql: "compiled" }),
      expressionOf: (slug: string) => ({ joins: ["joined"], value: slug }),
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

  it("selects the lemmas under a path, each join once, binding after the filter's values", async () => {
    const found = await service.matched(
      undefined,
      [
        { attribute: "gender", value: "neuter" },
        { attribute: "declension", value: "" },
      ],
      { columns: "lexemes.id", joins: ["joined"] },
    );

    expect(found).toStrictEqual({
      parameters: ["first", "neuter", ""],
      sql: "with filtered as (compiled), matched as (select lexemes.id from filtered inner join lexemes as lexemes on lexemes.id = filtered.lexeme_id joined where gender = $2::text and declension = $3::text)",
    });
  });
});
