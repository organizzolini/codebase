import { ConfigService } from "@nestjs/config";
import { beforeAll, describe, expect, it } from "vitest";

import { QueryRootsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AttributesService } from "../attributes/attributes.service";
import { DictionaryErrorsService } from "../dictionary-errors/dictionary-errors.service";

import { DictionaryRequestsService } from "./dictionary-requests.service";

const PROVIDERS = [
  AttributesService,
  DictionaryErrorsService,
  { provide: ConfigService, useValue: new ConfigService({}) },
  QueryRootsService,
];

describe(DictionaryRequestsService, () => {
  let service: DictionaryRequestsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      DictionaryRequestsService,
      {
        providers: PROVIDERS,
      },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DictionaryRequestsService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(DictionaryRequestsService);
  });

  it("reads a path's options as headings of their slugs", () => {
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
      chosen: [{ field: "gender", value: "neuter" }],
      levels: ["part-of-speech", "gender"],
      pagination: { page: 2, size: 5 },
      path: [
        { field: "part-of-speech", value: "proper-noun" },
        { field: "gender", value: "other" },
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
});
