import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { graphqlMockServer } from "@codebase/interface/testing";

import { lexicoApi } from "../../../../../../../../../testing/lexico-api";
import {
  LibraryChildrenDocument,
  LibraryWorksDocument,
} from "../../../../../../../../graphql/generated/operations";

import {
  getLibraryChildren,
  getLibraryWorks,
} from "./library-text-tree.utilities";

describe("library-text-tree", () => {
  it("asks for a page of the Texts under a Text", async () => {
    const requests: unknown[] = [];
    const empty = { pageCount: 0, texts: [], totalCount: 0 };
    graphqlMockServer.use(
      lexicoApi.query(LibraryChildrenDocument, ({ variables }) => {
        requests.push(variables);

        return HttpResponse.json({ data: { libraryChildren: empty } });
      }),
    );

    await expect(
      getLibraryChildren({ page: 2, parentTextId: "p", search: "x" }),
    ).resolves.toStrictEqual(empty);
    expect(requests).toStrictEqual([
      { page: 2, pageSize: 100, parentTextId: "p", search: "x" },
    ]);
  });

  it("asks for a page of an author's works", async () => {
    const requests: unknown[] = [];
    const empty = { pageCount: 0, texts: [], totalCount: 0 };
    graphqlMockServer.use(
      lexicoApi.query(LibraryWorksDocument, ({ variables }) => {
        requests.push(variables);

        return HttpResponse.json({ data: { libraryWorks: empty } });
      }),
    );

    await expect(
      getLibraryWorks({ authorId: "a1", page: 2, search: "" }),
    ).resolves.toStrictEqual(empty);
    expect(requests).toStrictEqual([
      {
        authorId: "a1",
        filters: {
          authorYears: null,
          eras: null,
          inscriptionTypes: null,
          inscriptionYears: null,
          lineCount: null,
          materials: null,
          printYears: null,
          provinces: null,
          wordCount: null,
        },
        page: 2,
        pageSize: 50,
        search: "",
        sort: null,
      },
    ]);
  });

  it("abandons either read when the reader leaves", async () => {
    const gone = AbortSignal.abort();

    await expect(
      getLibraryChildren({ page: 1, parentTextId: "p", search: "" }, gone),
    ).rejects.toBe(gone.reason);
    await expect(
      getLibraryWorks({ authorId: "a1", page: 1, search: "" }, gone),
    ).rejects.toBe(gone.reason);
  });
});
