import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CatalogService } from "../catalog/catalog.service";
import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";

import { DictionaryRequestsService } from "./dictionary-requests.service";

const PROVIDERS = [
  CatalogService,
  {
    provide: DictionaryFilterSqlService,
    useValue: createMock<DictionaryFilterSqlService>({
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
        grouping: { levels: ["part-of-speech", "gender"] },
        pagination: { page: 2, size: 5 },
        path: ["part-of-speech/proper-noun", "gender/none"],
      }),
    ).toStrictEqual({
      pagination: { page: 2, size: 5 },
      path: [
        { attribute: "part-of-speech", value: "properNoun" },
        { attribute: "gender", value: "" },
      ],
      sorts: [],
    });
  });

  it("adds each join once and binds after the parameters given", () => {
    const parameters: unknown[] = ["first"];

    expect(
      service.narrow(
        [
          { attribute: "gender", value: "neuter" },
          { attribute: "declension", value: "" },
        ],
        parameters,
      ),
    ).toStrictEqual({
      conditions: ["gender = $2::text", "declension = $3::text"],
      joins: ["joined"],
    });
    expect(parameters).toStrictEqual(["first", "neuter", ""]);
  });
});
