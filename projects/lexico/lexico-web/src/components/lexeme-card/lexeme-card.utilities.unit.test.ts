/* cspell:words operaque */
import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError } from "@codebase/presentation";

import { LibraryFacetsDocument } from "../../graphql/generated/operations";
import {
  DEFAULT_LEXICO_API_URL,
  lexicoApiUrlSchema,
} from "../../lexico-web.constants";

import { queryApi } from "./lexeme-card.constants";
import {
  chooseHeading,
  describeFrequency,
  matchForms,
  readApi,
  toLexemeForms,
} from "./lexeme-card.utilities";

import type { LexemeFormRow, LexemeResult } from "./lexeme-card.types";

const nominal = (
  word: string,
  case_: string,
  number = "singular",
): LexemeFormRow => ({
  case: case_,
  id: `${word}-${case_}-${number}`,
  kind: "NominalForm",
  number,
  word,
});
const opus = [
  nominal("opus", "nominative"),
  nominal("opus", "vocative"),
  nominal("opus", "accusative"),
  nominal("opera", "nominative", "plural"),
];
const amo: LexemeFormRow = {
  id: "1",
  kind: "FiniteVerbForm",
  mood: "indicative",
  number: "singular",
  person: "first",
  tense: "present",
  voice: "active",
  word: "amō",
};

/** Stands in for `fetch`, answering with the body a GraphQL API would. */
function answerWith(body: unknown): ReturnType<typeof vi.fn> {
  const fetchStandIn = vi.fn<() => unknown>(() => ({
    json: () => body,
    status: 200,
  }));
  vi.stubGlobal("fetch", fetchStandIn);

  return fetchStandIn;
}

/** Stands in for a `fetch` that answers nothing until its signal aborts. */
function neverAnswer(): void {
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
}

describe("lexeme card utilities", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  describe(matchForms, () => {
    it("groups the readings of one matched word, in grammar-book order", () => {
      expect(matchForms([amo, ...opus], "amo")).toStrictEqual([
        {
          groups: [["indicative", "active", "present", "singular", "first"]],
          text: "amō",
        },
      ]);
      expect(matchForms(opus, "Opus")).toStrictEqual([
        {
          groups: [
            ["nominative", "singular"],
            ["vocative", "singular"],
            ["accusative", "singular"],
          ],
          text: "opus",
        },
      ]);
    });

    it("matches the host of a word with an enclitic, and each word of a query", () => {
      expect(
        matchForms(opus, "operaque opus", "que").map((m) => m.text),
      ).toStrictEqual(["opus", "opera"]);
      expect(matchForms(opus, "que", "que")).toStrictEqual([]);
    });

    it("finds nothing when no form is spelled like the query", () => {
      expect(matchForms(opus, "work")).toStrictEqual([]);
    });
  });

  describe(describeFrequency, () => {
    it.each([
      [0, "Not in the library"],
      [1, "1 time in the library"],
      [1204, "1,204 times in the library"],
    ])("says %i as %s", (frequency, words) => {
      expect(describeFrequency(frequency)).toBe(words);
    });
  });

  describe(chooseHeading, () => {
    const result = {
      inflection: { conjugation: "first" },
      principalParts: ["amō"],
    } as unknown as LexemeResult;

    it("keeps the chosen parts and leaves out the rest", () => {
      expect(chooseHeading(result, new Set(["inflection"]))).toStrictEqual({
        inflection: { conjugation: "first" },
        principalParts: [],
      });
      expect(chooseHeading(result, new Set(["principal-parts"]))).toStrictEqual(
        {
          inflection: null,
          principalParts: ["amō"],
        },
      );
    });
  });

  describe(readApi, () => {
    const words = "The dictionary could not answer. Try again in a moment.";

    /** Reads under a time limit, as the dictionary does. */
    async function answer(
      timeLimit = 1000,
      signal?: AbortSignal,
    ): Promise<unknown> {
      return readApi(LibraryFacetsDocument, {}, { signal, timeLimit });
    }

    it("passes on the API's refusal, with its code", async () => {
      answerWith({
        errors: [{ extensions: { code: "NOT_FOUND" }, message: "No mood." }],
      });

      await expect(answer()).rejects.toStrictEqual(
        new ApiError("No mood.", "NOT_FOUND", 200),
      );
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
    ])("hides %s, logging it", async (_, code, respond) => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.stubGlobal("fetch", vi.fn(respond));

      await expect(answer()).rejects.toStrictEqual(new ApiError(words, code));
      expect(log).toHaveBeenCalledExactlyOnceWith(expect.any(Error));

      log.mockRestore();
    });

    it("names the subject a page gives it", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      answerWith({});

      await expect(
        readApi(
          LibraryFacetsDocument,
          {},
          { subject: "The library", timeLimit: 1000 },
        ),
      ).rejects.toThrow("The library could not answer. Try again in a moment.");

      log.mockRestore();
    });

    it("ends a read at its time limit, and says so", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      neverAnswer();

      await expect(
        answer(5, new AbortController().signal),
      ).rejects.toStrictEqual(
        new ApiError(
          "The dictionary took too long to answer. Try again in a moment.",
          undefined,
        ),
      );

      log.mockRestore();
    });

    it("ends a read its caller leaves, with no error of its own", async () => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      neverAnswer();
      const caller = new AbortController();
      const read = answer(1000, caller.signal);
      caller.abort();

      await expect(read).rejects.toBe(caller.signal.reason);
      expect(log).not.toHaveBeenCalled();

      log.mockRestore();
    });
  });

  describe(toLexemeForms, () => {
    it("puts a form's grammar beside its kind", () => {
      expect(
        toLexemeForms({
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
    it("posts to the default address and returns the data", async () => {
      const fetchStandIn = answerWith({ data: { libraryFacets: {} } });

      await expect(queryApi(LibraryFacetsDocument, {})).resolves.toStrictEqual({
        libraryFacets: {},
      });
      expect(fetchStandIn).toHaveBeenCalledWith(
        DEFAULT_LEXICO_API_URL,
        expect.objectContaining({ method: "POST" }),
      );
    });

    it("reads its address from VITE_LEXICO_API_URL", async () => {
      vi.stubEnv("VITE_LEXICO_API_URL", "https://api.example.test/graphql");
      vi.resetModules();
      const fetchStandIn = answerWith({ data: {} });
      const configured = await import("./lexeme-card.constants");

      await configured.queryApi(LibraryFacetsDocument, {});

      expect(fetchStandIn).toHaveBeenCalledWith(
        "https://api.example.test/graphql",
        expect.anything(),
      );
    });
  });

  describe("the API's address", () => {
    it.each(["", "api.example.test", "file:///etc/passwd", "ftp://a.test"])(
      "refuses %j",
      (address) => {
        expect(() => lexicoApiUrlSchema.parse(address)).toThrow(
          "VITE_LEXICO_API_URL",
        );
      },
    );
  });
});
