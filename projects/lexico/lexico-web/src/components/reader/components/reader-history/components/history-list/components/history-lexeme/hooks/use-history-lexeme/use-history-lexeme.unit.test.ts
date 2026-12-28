import { renderHook } from "@testing-library/react";
/* cspell:words rosam */
import { describe, expect, it } from "vitest";

import {
  FUZZY_MATCH,
  serveDictionaryApi,
  toLemma,
} from "../../../../../../../../../../../testing/dictionary-api";

import { useHistoryLexeme } from "./use-history-lexeme";

const { getHistoryLexeme } = renderHook(() => useHistoryLexeme()).result
  .current;

describe(useHistoryLexeme, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useHistoryLexeme());

    expect(result.current).toStrictEqual({
      getHistoryLexeme: expect.any(Function) as unknown,
    });
  });

  describe("history-lexeme", () => {
    describe("getHistoryLexeme", () => {
      it("reads the lexeme an entry recorded, without a search", async () => {
        const api = serveDictionaryApi();

        await expect(
          getHistoryLexeme({ lexemeId: "arma", word: "Arma" }),
        ).resolves.toMatchObject({ id: "arma", match: { kind: "exact-form" } });
        expect(api.lemmaRequests).toHaveLength(0);
      });

      it("shows the best match of an entry that kept no lexeme", async () => {
        const api = serveDictionaryApi();
        api.lemmas = [toLemma("rosa", { match: FUZZY_MATCH })];

        await expect(
          getHistoryLexeme({ word: "rosam" }),
        ).resolves.toMatchObject({
          id: "rosa",
          match: { distance: 1, kind: "fuzzy" },
        });
        expect(api.lemmaRequests[0]?.query.filtering?.root).toStrictEqual({
          condition: { field: "text", operator: "MATCHES", values: ["rosam"] },
        });
      });

      it("shows nothing for a blank word with no lexeme, without a search", async () => {
        const api = serveDictionaryApi();

        await expect(getHistoryLexeme({ word: "  " })).resolves.toBeNull();
        expect(api.lemmaRequests).toHaveLength(0);
      });

      it("finds nothing for a word the dictionary lacks", async () => {
        const api = serveDictionaryApi();
        api.lemmas = [];

        await expect(getHistoryLexeme({ word: "xyz" })).resolves.toBeNull();
      });

      it("abandons either read when the reader leaves", async () => {
        const gone = AbortSignal.abort();

        await expect(
          getHistoryLexeme({ lexemeId: "arma", word: "Arma" }, gone),
        ).rejects.toBe(gone.reason);
        await expect(getHistoryLexeme({ word: "rosam" }, gone)).rejects.toBe(
          gone.reason,
        );
      });
    });
  });
});
