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

  describe(utilities.answerApi, () => {
    const words = "The dictionary could not answer. Try again in a moment.";

    /** Reads under a time limit, as the dictionary does. */
    async function answer(timeLimit = 1000): Promise<unknown> {
      return utilities.answerApi(LibraryFacetsDocument, {}, timeLimit);
    }

    it("passes on the API's refusal, with its code", async () => {
      answerWith({
        errors: [{ extensions: { code: "NOT_FOUND" }, message: "No mood." }],
      });

      await expect(answer()).resolves.toStrictEqual({
        code: "NOT_FOUND",
        message: "No mood.",
      });
    });

    it.each<[string, string | undefined, () => unknown]>([
      [
        "a server that cannot be reached",
        "INTERNAL_SERVER_ERROR",
        () => {
          throw new TypeError("fetch failed: ECONNREFUSED 10.0.0.1:5003");
        },
      ],
      [
        "a gateway's HTML",
        "INTERNAL_SERVER_ERROR",
        () => ({
          json: () => {
            throw new SyntaxError("Unexpected token '<', \"<html>\"");
          },
          status: 502,
        }),
      ],
      [
        "a server error that names a code",
        "INTERNAL_SERVER_ERROR",
        () => ({
          json: () => ({
            errors: [
              { extensions: { code: "DOWN" }, message: "postgres is down" },
            ],
          }),
          status: 503,
        }),
      ],
      [
        "the API's own crash",
        "INTERNAL_SERVER_ERROR",
        () => ({
          json: () => ({
            errors: [
              {
                extensions: { code: "INTERNAL_SERVER_ERROR" },
                message: "connect ECONNREFUSED 10.0.0.2:5432",
              },
            ],
          }),
          status: 200,
        }),
      ],
      [
        "a body that is not JSON",
        undefined,
        () => ({
          json: () => {
            throw new SyntaxError("Unexpected token '<', \"<html>\"");
          },
          status: 200,
        }),
      ],
      [
        "an answer without data",
        undefined,
        () => ({ json: () => ({}), status: 200 }),
      ],
      [
        "an error with no code",
        undefined,
        () => ({
          json: () => ({
            errors: [{ message: "getaddrinfo ENOTFOUND postgres" }],
          }),
          status: 200,
        }),
      ],
    ])("hides %s, logging it on the server", async (_, code, respond) => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.stubGlobal("fetch", vi.fn(respond));

      await expect(answer()).resolves.toStrictEqual({ code, message: words });
      expect(log).toHaveBeenCalledExactlyOnceWith(expect.any(Error));

      log.mockRestore();
    });

    it("ends a read at its time limit, and says so", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.stubGlobal(
        "fetch",
        vi.fn(
          async (_url: string, { signal }: { signal: AbortSignal }) =>
            new Promise((_resolve, reject) => {
              signal.addEventListener("abort", () => {
                reject(signal.reason as Error);
              });
            }),
        ),
      );

      await expect(answer(5)).resolves.toStrictEqual({
        code: undefined,
        message:
          "The dictionary took too long to answer. Try again in a moment.",
      });

      log.mockRestore();
    });
  });

  describe(utilities.toLexemeForms, () => {
    it("puts a form's grammar beside its kind", () => {
      expect(
        utilities.toLexemeForms({
          wordForms: {
            edges: [
              {
                node: {
                  form: { __typename: "NominalForm", case: "genitive" },
                  id: "form-1",
                  word: "rosae",
                },
              },
            ],
          },
        }),
      ).toStrictEqual([
        { case: "genitive", id: "form-1", kind: "NominalForm", word: "rosae" },
      ]);
    });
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
