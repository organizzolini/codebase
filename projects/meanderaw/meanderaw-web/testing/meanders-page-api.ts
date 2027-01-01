import { HttpResponse } from "msw";

import { serveGraphqlApi } from "@codebase/interface/testing";

import {
  AttributesDocument,
  EquationDocument,
  FacetDocument,
  MeanderRowsDocument,
} from "../src/graphql/generated/operations";

import { meanderawApi } from "./meanderaw-api";
import { API_ATTRIBUTES } from "./meanderaw-attributes";

import type { MeanderRow } from "../src/components/meanders-page/meanders-page.types";
import type {
  EquationQuery,
  FacetQueryVariables,
  QueryInput,
} from "../src/graphql/generated/operations";

/** What the site asked the API. */
export interface MeandersPageApi {
  attributeReads: number;
  /** What it answers as the equation of any attribute. */
  equation: EquationQuery["equation"];
  /** The attributes whose equations it was asked for. */
  equations: string[];
  facets: QueryInput[];
  /** What a read of the attributes or an equation fails with, if it does. */
  failure: string | undefined;
  /** Holds the attributes' answer until the function it returns is called. */
  hold: () => () => void;
  /** Whether nothing matches. */
  isEmpty: boolean;
  /** The note of the heading it answers. */
  note: null | string;
  rows: QueryInput[];
  /** The reads of a heading's first meander alone. */
  samples: QueryInput[];
}

/** One meander as the API lists it. */
export const MEANDER: MeanderRow = {
  attributes: [
    { slug: "rows", values: ["4"] },
    { slug: "columns", values: ["2"] },
    { slug: "pattern", values: ["arcade", "comb"] },
  ],
  code: "04x02y6a6a6a6a",
  columns: 2,
  id: "1",
  repeats: 1,
  rows: 4,
  svg: '<svg width="30" height="67.5" viewBox="0 0 30 67.5" fill="none" xmlns="http://www.w3.org/2000/svg">\n<path d="M3 15H27" stroke="black"/>\n</svg>\n',
};

/** Serves the fixture attributes, one Arcade heading and one meander. */
export function serveMeandersPageApi(): MeandersPageApi {
  let held: Promise<void> = Promise.resolve();
  const api: MeandersPageApi = {
    attributeReads: 0,
    equation: [
      {
        parts: [
          { attribute: "dot-count", text: "Dot Count" },
          { attribute: null, text: " = 0" },
        ],
      },
      // Its attribute has no note to say.
      {
        parts: [
          { attribute: "columns", text: "Columns" },
          { attribute: null, text: " ≥ 2" },
        ],
      },
    ],
    equations: [],
    facets: [],
    failure: undefined,
    hold: () => {
      let release = (): void => {};
      held = new Promise<void>((resolve) => {
        release = resolve;
      });

      return release;
    },
    isEmpty: false,
    note: "Arches in a row.",
    rows: [],
    samples: [],
  };

  serveGraphqlApi(
    meanderawApi.query(AttributesDocument, async () => {
      api.attributeReads += 1;
      await held;

      if (api.failure !== undefined) {
        return HttpResponse.json({ errors: [{ message: api.failure }] });
      }

      return HttpResponse.json({ data: { attributes: API_ATTRIBUTES } });
    }),
    meanderawApi.query(EquationDocument, ({ variables }) => {
      api.equations.push(variables.attribute);

      return HttpResponse.json(
        api.failure === undefined
          ? { data: { equation: api.equation } }
          : { errors: [{ message: api.failure }] },
      );
    }),
    meanderawApi.query(FacetDocument, ({ variables }) => {
      const queries = toQueries(variables);
      api.facets.push(...queries);

      return HttpResponse.json({
        data: {
          meandersByPath: queries.map(() => ({
            groups: {
              headings: api.isEmpty
                ? []
                : [
                    {
                      count: 1,
                      filter: "pattern/arcade",
                      metrics: [],
                      name: "Arcade",
                      note: api.note,
                    },
                  ],
              pageInfo: { total: api.isEmpty ? 0 : 1 },
            },
          })),
        },
      });
    }),
    meanderawApi.query(MeanderRowsDocument, ({ variables }) => {
      const queries = toQueries(variables);
      const isSample = queries.every(({ pagination }) => pagination.size === 1);
      (isSample ? api.samples : api.rows).push(...queries);

      return HttpResponse.json({
        data: {
          meandersByPath: queries.map(() => ({
            meanders: api.isEmpty ? [] : [MEANDER],
            pageInfo: { total: api.isEmpty ? 0 : 1 },
          })),
        },
      });
    }),
  );

  return api;
}

/** The query of each path, as the API reads it; the top's names no path. */
function toQueries({ paths, query }: FacetQueryVariables): QueryInput[] {
  return [paths]
    .flat()
    .map((path) =>
      path.length === 0 ? query : { ...query, path: [path].flat() },
    );
}
