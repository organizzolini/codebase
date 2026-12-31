import { ConfigService } from "@nestjs/config";
import { beforeAll, describe, expect, it } from "vitest";

import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  QueryRootsService,
} from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { QueryErrorsService } from "../../../queries/modules/query-errors/query-errors.service";
import { QueryFiltersService } from "../../../queries/modules/query-filters/query-filters.service";
import { QueriesService } from "../../../queries/queries.service";
import { AttributesService } from "../attributes/attributes.service";

import { DictionaryRequestsService } from "./dictionary-requests.service";

const PROVIDERS = [
  AttributesService,
  QueriesService,
  QueryErrorsService,
  QueryFiltersService,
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
          facets: ["part-of-speech", "gender"],
        },
        pagination: { page: 2, size: 5 },
        path: ["part-of-speech/proper-noun", "gender/other"],
      }),
    ).toStrictEqual({
      facets: ["part-of-speech", "gender"],
      filtering: undefined,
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
          facets: ["usage", "gender"],
        },
        pagination: { page: 1, size: 5 },
        path: ["adverb-type/other"],
      }).facets,
    ).toStrictEqual(["adverb-type", "preposition-case", "gender"]);
  });

  it.each(["lemma", "frequency", "relevance", "count"])(
    "takes a sort by %s",
    (field) => {
      const facets = [{ field, order: "ascending" as const }];

      expect(
        service.read({
          pagination: { page: 1, size: 5 },
          sorting: { facets },
        }).sorts,
      ).toStrictEqual(facets);
    },
  );

  it("reads a sorted root as its sortable attributes, in the root's order", () => {
    expect(
      service.read({
        pagination: { page: 1, size: 5 },
        sorting: {
          facets: [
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

  it("still takes at most one count facet beside a root", () => {
    const facets = ["word", "count", "count"].map((field) => ({
      field,
      order: "ascending" as const,
    }));

    expect(() =>
      service.read({ pagination: { page: 1, size: 5 }, sorting: { facets } }),
    ).toThrow("A sorting takes at most one count facet.");
  });

  it("limits a sorting's facets as sent", () => {
    const facets = Array.from({ length: 9 }, () => ({
      field: "word",
      order: "ascending" as const,
    }));

    expect(() =>
      service.read({ pagination: { page: 1, size: 5 }, sorting: { facets } }),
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
