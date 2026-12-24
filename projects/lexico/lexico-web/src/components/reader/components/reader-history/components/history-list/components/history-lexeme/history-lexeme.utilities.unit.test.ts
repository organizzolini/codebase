/* cspell:words rosam */

import { describe, expect, it } from "vitest";

import {
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../../../../../../../testing/dictionary-api";

import { findHistoryLexeme } from "./history-lexeme.utilities";

describe("history-lexeme", () => {
  describe(findHistoryLexeme, () => {
    it("reads the lexeme an entry recorded, without a search", async () => {
      const api = serveDictionaryApi();

      await expect(
        findHistoryLexeme({ lexemeId: "arma", word: "Arma" }),
      ).resolves.toMatchObject({ id: "arma", match: { kind: "exact-form" } });
      expect(api.lemmaRequests).toHaveLength(0);
    });

    it("shows the best match of an entry that kept no lexeme", async () => {
      const api = serveDictionaryApi();
      api.lemmas = [toLemma("rosa", { match: FUZZY_MATCH })];

      await expect(findHistoryLexeme({ word: "rosam" })).resolves.toMatchObject(
        {
          id: "rosa",
          match: { distance: 1, kind: "fuzzy" },
        },
      );
      expect(api.lemmaRequests[0]?.query.filtering?.root).toStrictEqual({
        condition: { field: "text", operator: "MATCHES", values: ["rosam"] },
      });
    });

    it("finds nothing for a word the dictionary lacks", async () => {
      const api = serveDictionaryApi();
      api.lemmas = [];

      await expect(findHistoryLexeme({ word: "xyz" })).resolves.toBeNull();
    });
  });
});
