import { ConfigService } from "@nestjs/config";
import { beforeAll, describe, expect, it } from "vitest";

import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  QueryRootsService,
} from "@codebase/interface";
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
      filtering: undefined,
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

  it("reads a sorted root as its sortable attributes, in the root's order", () => {
    expect(
      service.read({
        pagination: { page: 1, size: 5 },
        sorting: {
          levels: [
            { field: "word", order: "descending" },
            { field: "texts", order: "ascending" },
          ],
        },
      }).sorts,
    ).toStrictEqual([
      { field: "frequency", order: "descending" },
      { field: "lemma", order: "ascending" },
    ]);
  });

  it("still takes at most one count level beside a root", () => {
    const levels = ["word", "count", "count"].map((field) => ({
      field,
      order: "ascending" as const,
    }));

    expect(() =>
      service.read({ pagination: { page: 1, size: 5 }, sorting: { levels } }),
    ).toThrow("A sorting takes at most one count level.");
  });

  it("limits a sorting's levels as sent", () => {
    const levels = Array.from({ length: 9 }, () => ({
      field: "word",
      order: "ascending" as const,
    }));

    expect(() =>
      service.read({ pagination: { page: 1, size: 5 }, sorting: { levels } }),
    ).toThrow("<=8");
  });

  it("reads a root's `any` in a filter as its attributes'", () => {
    const { filtering } = service.read({
      filtering: {
        root: {
          condition: {
            field: "usage",
            operator: ConditionOperator.ANY,
            values: [],
          },
        },
      },
      pagination: { page: 1, size: 5 },
    });

    expect(filtering).toStrictEqual({
      root: {
        or: ["adverb-type", "preposition-case"].map((field) => ({
          condition: { field, operator: ConditionOperator.ANY, values: [] },
        })),
      },
    });
  });

  it("takes a filter at the node limit whose root's `any` expands past it", () => {
    // The `and`, the root's `any`, and a condition with its values.
    const read = (count: number): unknown =>
      service.read({
        filtering: {
          root: {
            and: [
              {
                condition: {
                  field: "usage",
                  operator: ConditionOperator.ANY,
                  values: [],
                },
              },
              {
                condition: {
                  field: "gender",
                  operator: ConditionOperator.IS,
                  values: Array.from({ length: count }, () => "feminine"),
                },
              },
            ],
          },
        },
        pagination: { page: 1, size: 5 },
      }).filtering;

    expect(() => read(FILTER_MAXIMUM_NODES - 2)).toThrow("nodes");
    expect(read(FILTER_MAXIMUM_NODES - 3)).toMatchObject({
      root: { and: [{ or: [{}, {}] }, {}] },
    });
  });
});
