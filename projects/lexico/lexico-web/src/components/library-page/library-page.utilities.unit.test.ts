import { HttpResponse } from "msw";
import { describe, expect, it, vi } from "vitest";

import { graphqlMockServer } from "@codebase/interface/testing";
import { createQueryClient } from "@codebase/presentation";

import { lexicoApi } from "../../../testing/lexico-api";
import {
  LIBRARY_ATTRIBUTES,
  serveLibraryApi,
} from "../../../testing/library-api";
import {
  AuthorEra,
  LibraryDocument,
  LibraryFacetsDocument,
} from "../../graphql/generated/operations";

import * as utilities from "./library-page.utilities";

import type { LibraryQueryVariables } from "../../graphql/generated/operations";

describe("library-page", () => {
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

  it("takes the page's defaults and sorts from the API's rows", () => {
    const catalog = utilities.toLibraryCatalog(LIBRARY_ATTRIBUTES);

    expect(catalog).toMatchObject({
      defaultGrouping: { facets: ["author", "work"] },
      defaultSelecting: {
        attributes: ["author-full-name", "era", "author-years"],
        metrics: ["texts", "works"],
      },
      defaultSort: { field: "title", order: "ASCENDING" },
      isRanked: false,
      search: [{ field: "about-any-field", operator: "CONTAINS" }],
    });
    expect(catalog.sorts?.map(({ slug }) => slug)).toStrictEqual([
      "count",
      "texts",
      "works",
    ]);
    // Without these the results cannot tell a property from a column.
    expect(
      catalog.attributes.find(({ slug }) => slug === "author")?.properties,
    ).toStrictEqual(["author-full-name", "era", "author-years"]);
  });

  it("abandons a catalog nobody waits for", async () => {
    serveLibraryApi();
    const log = vi.spyOn(console, "error");
    const request = vi.spyOn(globalThis, "fetch");
    const client = createQueryClient();
    const options = utilities.toLibraryCatalogOptions();

    const reading = client.query(options);
    await vi.waitFor(() => {
      expect(request).toHaveBeenCalledTimes(1);
    });
    await client.cancelQueries({ queryKey: options.queryKey });

    await expect(reading).rejects.toThrow("CancelledError");
    expect(request.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    // Nothing failed, so nothing is logged.
    expect(log).not.toHaveBeenCalled();
  });

  it("groups by nothing when the API names no default", () => {
    expect(
      utilities.toLibraryCatalog({ ...LIBRARY_ATTRIBUTES, attributes: [] })
        .defaultGrouping,
    ).toBeUndefined();
  });

  it("reads back the search it writes, and no other filter", () => {
    const query = utilities.validateLibrarySearch({
      ...utilities.toLibrarySearch(" Ovid "),
    });

    expect(query.filtering?.rules).toStrictEqual([
      {
        either: "search",
        field: "about-any-field",
        operator: "CONTAINS",
        values: ["Ovid"],
      },
    ]);
    expect(utilities.listLibrarySearches(query)).toStrictEqual(["Ovid"]);
    expect(
      utilities.listLibrarySearches({
        filtering: {
          rules: [
            { field: "title", operator: "CONTAINS", values: ["liber"] },
            {
              field: "about-any-field",
              negated: true,
              operator: "CONTAINS",
              values: ["roma"],
            },
            { field: "about-any-field", operator: "CONTAINS", values: [" "] },
          ],
        },
      }),
    ).toStrictEqual([]);
    expect(utilities.listLibrarySearches({})).toStrictEqual([]);
  });

  it("reads an old link as the default page", () => {
    expect(
      utilities.validateLibrarySearch({
        authorYearsMinimum: -100,
        eras: ["CLASSICAL"],
        group: ["ERA"],
        limit: 25,
        page: 3,
        search: "Vergil",
        sort: [{ direction: "ASCENDING", field: "AUTHOR_NAME" }],
      }),
    ).toStrictEqual({ display: [], layout: "list" });
  });
});
