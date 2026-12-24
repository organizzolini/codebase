import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { graphqlMockServer } from "@codebase/interface/testing";

import { lexicoApi } from "../../../testing/lexico-api";
import {
  AuthorEra,
  LibraryDocument,
  LibraryFacetsDocument,
} from "../../graphql/generated/operations";

import * as utilities from "./library-page.utilities";

import type { LibraryQueryVariables } from "../../graphql/generated/operations";

describe("library-grid", () => {
  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });

  it("asks for a page of authors with the URL's search and filters", async () => {
    const requests: LibraryQueryVariables[] = [];
    const empty = { authors: [], pageCount: 0, totalCount: 0 };
    graphqlMockServer.use(
      lexicoApi.query(LibraryDocument, ({ variables }) => {
        requests.push(variables);

        return HttpResponse.json({ data: { library: empty } });
      }),
    );

    await expect(
      utilities.getLibrary({
        eras: [AuthorEra.Classical],
        lineCountMinimum: 2,
        page: 3,
        search: "ovid",
      }),
    ).resolves.toStrictEqual(empty);
    expect(requests).toStrictEqual([
      {
        filters: {
          authorYears: null,
          eras: ["CLASSICAL"],
          inscriptionTypes: null,
          inscriptionYears: null,
          lineCount: { max: null, min: 2 },
          materials: null,
          printYears: null,
          provinces: null,
          wordCount: null,
        },
        group: null,
        page: 3,
        pageSize: 25,
        search: "ovid",
        sort: null,
      },
    ]);
  });

  it("asks for what there is to filter on", async () => {
    const requests: unknown[] = [];
    const none = { inscriptionTypes: [], materials: [], provinces: [] };
    graphqlMockServer.use(
      lexicoApi.query(LibraryFacetsDocument, ({ variables }) => {
        requests.push(variables);

        return HttpResponse.json({ data: { libraryFacets: none } });
      }),
    );

    await expect(utilities.getLibraryFacets()).resolves.toStrictEqual(none);
    expect(requests).toStrictEqual([{}]);
  });
});
