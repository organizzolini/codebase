import { afterEach, describe, expect, it, vi } from "vitest";

import { LibraryFacetsDocument } from "../../graphql/generated/operations";

import { DEFAULT_LEXICO_API_URL } from "./search-api.constants";
import * as utilities from "./search-page.utilities";
import { queryApi } from "./search-page.utilities";

/** Stands in for `fetch`, answering with the body a GraphQL API would. */
function answerWith(body: unknown): ReturnType<typeof vi.fn> {
  const fetchStandIn = vi.fn(() => ({ json: () => body }));
  vi.stubGlobal("fetch", fetchStandIn);

  return fetchStandIn;
}

describe("search-page", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("exposes its public functions", () => {
    expect(utilities).toBeDefined();
  });

  describe(queryApi, () => {
    it("posts the query to the lexico API and returns its data", async () => {
      const fetchStandIn = answerWith({ data: { libraryFacets: {} } });

      await expect(queryApi(LibraryFacetsDocument, {})).resolves.toStrictEqual({
        libraryFacets: {},
      });
      expect(fetchStandIn).toHaveBeenCalledWith(
        process.env["LEXICO_API_URL"] ?? DEFAULT_LEXICO_API_URL,
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("throws the first error the API reports", async () => {
      answerWith({ errors: [{ message: "no such field" }] });

      await expect(queryApi(LibraryFacetsDocument, {})).rejects.toThrow(
        "no such field",
      );
    });
  });
});
